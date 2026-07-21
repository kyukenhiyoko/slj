<?php
mb_language("Japanese");
mb_internal_encoding("UTF-8");

$to = "info@tetherium.co.jp";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Location: contact.html");
    exit;
}

$name = trim($_POST["name"] ?? "");
$email = trim($_POST["email"] ?? "");
$message = trim($_POST["message"] ?? "");
$category = trim($_POST["category"] ?? "");
$privacy_consent = $_POST["privacy_consent"] ?? "";
$allowed_categories = ["建設・不動産", "SUMOU Live JAPAN", "生活SIM・生活サポート", "店結", "テザアスリート", "採用", "その他"];

if ($name === "" || $email === "" || $message === "" || !in_array($category, $allowed_categories, true) || $privacy_consent !== "同意する") {
    echo "<script>alert('必須項目を入力してください。'); location.href='contact.html';</script>";
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo "<script>alert('メールアドレスの形式が正しくありません。'); location.href='contact.html';</script>";
    exit;
}

$safe_name = str_replace(["\r", "\n"], "", $name);
$safe_email = str_replace(["\r", "\n"], "", $email);
$safe_category = str_replace(["\r", "\n"], "", $category);

$subject_text = "【HP問い合わせ／" . $safe_category . "】" . $safe_name;
$subject = mb_encode_mimeheader(
    mb_convert_encoding($subject_text, "ISO-2022-JP", "UTF-8"),
    "ISO-2022-JP"
);

$body = "サイトからのお問い合わせ内容です。\n\n";
$body .= "【お名前】\n" . $safe_name . "\n\n";
$body .= "【メールアドレス】\n" . $safe_email . "\n\n";
$body .= "【お問い合わせ種別】\n" . $safe_category . "\n\n";
$body .= "【内容】\n" . $message . "\n";
$body = mb_convert_encoding($body, "ISO-2022-JP", "UTF-8");

$headers = "From: info@tetherium.co.jp\r\n";
$headers .= "Reply-To: " . $safe_email . "\r\n";
$headers .= "Content-Type: text/plain; charset=ISO-2022-JP\r\n";

if (mail($to, $subject, $body, $headers)) {
    echo "<script>alert('送信完了'); location.href='index.html';</script>";
} else {
    echo "<script>alert('送信失敗'); location.href='contact.html';</script>";
}
?>
