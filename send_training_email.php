<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['error' => 'Invalid request method']);
    exit;
}

// Get JSON input
$data = json_decode(file_get_contents('php://input'), true);

if (!$data) {
    // Try $_POST if not JSON
    $data = $_POST;
}

$name = isset($data['name']) ? strip_tags(trim($data['name'])) : '';
$email = isset($data['email']) ? filter_var(trim($data['email']), FILTER_SANITIZE_EMAIL) : '';
$phone = isset($data['phone']) ? strip_tags(trim($data['phone'])) : '';
$location = isset($data['location']) ? strip_tags(trim($data['location'])) : '';
$trainingMode = isset($data['trainingMode']) ? strip_tags(trim($data['trainingMode'])) : '';
$program = isset($data['program']) ? strip_tags(trim($data['program'])) : '';
$schedule = isset($data['schedule']) ? strip_tags(trim($data['schedule'])) : '';
$payment = isset($data['payment']) ? strip_tags(trim($data['payment'])) : '';
$notes = isset($data['notes']) ? strip_tags(trim($data['notes'])) : '';

// Check required fields
if (empty($name) || empty($email) || empty($program)) {
    http_response_code(400);
    echo json_encode(['error' => 'Please fill all required fields.']);
    exit;
}

// Recipient email
$to = 'intellectmedia@gmail.com'; 
$subject = 'New Training Registration: ' . $program;

// Email content
$message = "You have received a new training registration.\n\n";
$message .= "Student Details:\n";
$message .= "Name: $name\n";
$message .= "Email: $email\n";
$message .= "Phone: $phone\n";
$message .= "Location: $location\n\n";
$message .= "Course Details:\n";
$message .= "Program: $program\n";
$message .= "Training Mode: $trainingMode\n";
$message .= "Preferred Schedule: $schedule\n";
$message .= "Payment Option: $payment\n\n";
$message .= "Notes:\n$notes\n";

// Headers
$headers = "From: $name <$email>\r\n";
$headers .= "Reply-To: $email\r\n";
$headers .= "X-Mailer: PHP/" . phpversion();

// Send email
if (mail($to, $subject, $message, $headers)) {
    http_response_code(200);
    echo json_encode(['success' => true, 'message' => 'Registration sent successfully.']);
} else {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to send email.']);
}
?>
