<?php
header('Content-Type: application/json; charset=utf-8');

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require __DIR__ . '/vendor/Exception.php';
require __DIR__ . '/vendor/PHPMailer.php';
require __DIR__ . '/vendor/SMTP.php';

$configFile = __DIR__ . '/email_config.php';
if (!file_exists($configFile)) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'message' => 'Email is not configured. Missing email_config.php']);
    exit;
}

$config = require $configFile;

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'message' => 'Invalid request method.']);
    exit;
}

$name   = trim($_POST['name'] ?? '');
$email  = trim($_POST['email'] ?? '');
$number = trim($_POST['number'] ?? '');
$event  = trim($_POST['event'] ?? '');

if ($name === '' || $email === '' || $number === '' || $event === '') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'message' => 'Please fill in all fields.']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'message' => 'Please enter a valid email address.']);
    exit;
}

$nameSafe   = htmlspecialchars($name, ENT_QUOTES, 'UTF-8');
$emailSafe  = htmlspecialchars($email, ENT_QUOTES, 'UTF-8');
$numberSafe = htmlspecialchars($number, ENT_QUOTES, 'UTF-8');
$eventSafe  = htmlspecialchars($event, ENT_QUOTES, 'UTF-8');

$body = "
<h2>New contact inquiry</h2>
<p><strong>Name:</strong> {$nameSafe}</p>
<p><strong>Email:</strong> {$emailSafe}</p>
<p><strong>Mobile:</strong> +91 {$numberSafe}</p>
<p><strong>Event:</strong> {$eventSafe}</p>
";

$mail = new PHPMailer(true);

try {
    $mail->isSMTP();
    $mail->Host       = $config['smtp_host'];
    $mail->SMTPAuth   = true;
    $mail->Username   = $config['smtp_user'];
    $mail->Password   = str_replace(' ', '', $config['smtp_pass']);
    $mail->SMTPSecure = $config['smtp_secure'];
    $mail->Port       = (int) $config['smtp_port'];
    $mail->CharSet    = 'UTF-8';

    $mail->setFrom($config['from_email'], $config['from_name']);
    $mail->addAddress($config['to_email']);
    $mail->addReplyTo($email, $name);

    $mail->isHTML(true);
    $mail->Subject = 'New inquiry — Shachhabikala Films';
    $mail->Body    = $body;
    $mail->AltBody = "Name: {$name}\nEmail: {$email}\nMobile: +91 {$number}\nEvent: {$event}";

    $mail->send();

    echo json_encode(['ok' => true, 'message' => 'Thank you! Your message was sent successfully.']);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'ok'      => false,
        'message' => 'Could not send email. Please call us or use WhatsApp. Server: ' . $mail->ErrorInfo,
    ]);
}
