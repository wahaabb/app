<?php
require_once 'db.php';

$user_id = $_GET['user_id'] ?? null;
$role = $_GET['role'] ?? null;

if (!$user_id || !$role) {
    sendResponse(false, null, "User ID and role are required");
}

if ($role === 'user') {
    // Client dashboard
    $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM mvp_bookings WHERE client_id = ? AND status IN ('Requested', 'Accepted', 'On The Way')");
    $stmt->execute([$user_id]);
    $active_bookings = $stmt->fetch(PDO::FETCH_ASSOC)['count'];

    $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM mvp_bookings WHERE client_id = ? AND status = 'Completed'");
    $stmt->execute([$user_id]);
    $completed_bookings = $stmt->fetch(PDO::FETCH_ASSOC)['count'];

    $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM saved_mechanics WHERE client_id = ?");
    $stmt->execute([$user_id]);
    $saved_mechanics = $stmt->fetch(PDO::FETCH_ASSOC)['count'];

    sendResponse(true, [
        "active_bookings" => $active_bookings,
        "completed_bookings" => $completed_bookings,
        "saved_mechanics" => $saved_mechanics
    ], "Client dashboard data fetched");

} elseif ($role === 'provider') {
    // Provider dashboard
    $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM mvp_bookings WHERE provider_id = ? AND status = 'Requested'");
    $stmt->execute([$user_id]);
    $pending_jobs = $stmt->fetch(PDO::FETCH_ASSOC)['count'];

    $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM mvp_bookings WHERE provider_id = ? AND status IN ('Accepted', 'On The Way')");
    $stmt->execute([$user_id]);
    $active_jobs = $stmt->fetch(PDO::FETCH_ASSOC)['count'];

    $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM mvp_bookings WHERE provider_id = ? AND status = 'Completed'");
    $stmt->execute([$user_id]);
    $completed_jobs = $stmt->fetch(PDO::FETCH_ASSOC)['count'];

    // Dummy earnings for MVP since no price is stored in bookings
    $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM mvp_bookings WHERE provider_id = ? AND status = 'Completed' AND DATE(updated_at) = CURDATE()");
    $stmt->execute([$user_id]);
    $completed_today = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    $todays_earnings = $completed_today * 50; // Assume 50 per job

    $stmt = $pdo->prepare("SELECT rating, total_ratings FROM users WHERE id = ?");
    $stmt->execute([$user_id]);
    $user_data = $stmt->fetch(PDO::FETCH_ASSOC);

    sendResponse(true, [
        "pending_jobs" => $pending_jobs,
        "active_jobs" => $active_jobs,
        "completed_jobs" => $completed_jobs,
        "todays_earnings" => $todays_earnings,
        "rating" => $user_data['rating'] ?? 0,
        "total_ratings" => $user_data['total_ratings'] ?? 0
    ], "Provider dashboard data fetched");
} else {
    sendResponse(false, null, "Invalid role");
}
?>
