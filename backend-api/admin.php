<?php
require_once 'db.php';

$action = $_GET['action'] ?? 'get_stats';

if ($action === 'get_stats') {
    try {
        $totalUsers = $pdo->query("SELECT COUNT(*) FROM users")->fetchColumn();
        $totalBookings = $pdo->query("SELECT COUNT(*) FROM mvp_bookings")->fetchColumn();
        
        $statusCounts = $pdo->query("SELECT status, COUNT(*) as count FROM mvp_bookings GROUP BY status")->fetchAll(PDO::FETCH_ASSOC);

        $stats = [
            "total_users" => $totalUsers,
            "total_bookings" => $totalBookings,
            "bookings_by_status" => $statusCounts
        ];
        sendResponse(true, $stats, "Admin stats fetched");
    } catch (PDOException $e) {
        sendResponse(false, null, "Error fetching stats: " . $e->getMessage());
    }
} else {
    sendResponse(false, null, "Invalid action");
}
?>
