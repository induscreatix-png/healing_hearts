<?php
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require __DIR__.'/config.php';

$articles = [
    ['Breast Cancer Awareness', 'Breast Cancer', 'Breast cancer is a group of diseases that can affect breast tissue. Screening recommendations depend on age, personal history, and local guidance, so discuss an appropriate plan with a healthcare professional. Ask for medical advice about a new lump, skin or nipple change, unusual discharge, or another persistent change. These changes can have non-cancer causes and still deserve assessment.'],
    ['Bone Disease Awareness: Osteoporosis', 'Bone Disease', 'Osteoporosis weakens bones and can increase the chance of fractures; it may have no obvious symptoms until a fracture occurs. Bone-health habits such as weight-bearing activity, balanced nutrition, avoiding smoking, and preventing falls can help, though individual needs vary. Ask a healthcare professional whether bone-density testing or treatment is appropriate, particularly if you have risk factors or a low-impact fracture.'],
    ['Diabetes Awareness', 'Diabetes', 'Diabetes affects how the body manages blood sugar. Increased thirst, frequent urination, fatigue, or blurred vision can occur, but symptoms alone cannot diagnose diabetes. A healthcare professional can arrange appropriate testing and discuss a care plan, which may include nutrition, activity, monitoring, and medication.'],
    ['Heart Disease Awareness', 'Heart Disease', 'Heart disease includes conditions that affect the heart and blood vessels. Blood pressure, cholesterol, smoking, diabetes, family history, and other factors can affect personal risk. Routine checkups can help assess risk and discuss prevention. Sudden severe chest discomfort, difficulty breathing, fainting, or similar urgent symptoms need immediate medical attention; contact local emergency services.'],
    ['Asthma Awareness', 'Asthma', 'Asthma is a long-term condition that can cause episodes of wheezing, coughing, chest tightness, or shortness of breath. A healthcare professional can assess symptoms, discuss possible triggers, and create an individual action plan. Use prescribed medicines as directed. Severe breathing difficulty needs urgent medical attention.'],
];

$findArticle = $pdo->prepare('SELECT id FROM articles WHERE title=? LIMIT 1');
$insertArticle = $pdo->prepare('INSERT INTO articles(title,category,content) VALUES(?,?,?)');

$pdo->beginTransaction();
try {
    foreach ($articles as [$title, $category, $content]) {
        $findArticle->execute([$title]);
        if (!$findArticle->fetchColumn()) {
            $insertArticle->execute([$title, $category, $content]);
        }
    }

    $pdo->commit();
    echo 'Awareness articles are ready.'.PHP_EOL;
} catch (Throwable $error) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    throw $error;
}
