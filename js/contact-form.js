(function ($) {
  "use strict";

  $(".footer-form").on("submit", function (e) {
    e.preventDefault();

    var $form = $(this);
    var $btn = $form.find('button[type="submit"]');
    var originalText = $btn.text();

    $form.find(".form-message").remove();
    $btn.prop("disabled", true).text("Sending...");

    $.ajax({
      url: $form.attr("action") || "contact_process.php",
      type: "POST",
      data: $form.serialize(),
      dataType: "json",
    })
      .done(function (res) {
        var cls = res.ok ? "alert-success" : "alert-danger";
        $form.prepend(
          '<div class="form-message alert ' +
            cls +
            '">' +
            (res.message || "Done.") +
            "</div>"
        );
        if (res.ok) {
          $form[0].reset();
          $form.find(".country-code").val("+91");
        }
      })
      .fail(function (xhr) {
        var msg =
          "Could not send message. Make sure the site is running on a PHP server (e.g. XAMPP), not opened as a file.";
        try {
          var json = JSON.parse(xhr.responseText);
          if (json.message) msg = json.message;
        } catch (err) {
          if (xhr.responseText && xhr.responseText.indexOf("failed") !== -1) {
            msg = xhr.responseText;
          }
        }
        $form.prepend(
          '<div class="form-message alert alert-danger">' + msg + "</div>"
        );
      })
      .always(function () {
        $btn.prop("disabled", false).text(originalText);
      });
  });
})(jQuery);
