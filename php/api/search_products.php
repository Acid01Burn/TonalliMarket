<?php
header('Content-Type: application/json');
require_once '../conexion.php';

try {
    $query = isset($_GET['q']) ? trim($_GET['q']) : '';
    
    if (strlen($query) < 2) {
        echo json_encode(['error' => 'Por favor, ingresa al menos 2 caracteres']);
        exit;
    }
    
    $search_term = "%$query%";
    $stmt = $conexion->prepare("
        SELECT id, nombre, descripcion, precio, imagen 
        FROM productos 
        WHERE nombre LIKE ? OR descripcion LIKE ? 
        LIMIT 10
    ");
    $stmt->execute([$search_term, $search_term]);
    $resultados = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode([
        'success' => true,
        'resultados' => $resultados,
        'cantidad' => count($resultados)
    ]);
} catch (Exception $e) {
    echo json_encode(['error' => 'Error en la búsqueda']);
}
?>