import pool from '../config/db.js';
export async function gods(req, res) {
    const [rows] = await pool.execute(
        'SELECT id, name, image_url, description FROM gods WHERE is_active = 1 ORDER BY display_order, id'
    );
    res.json({ gods: rows });
}
export async function todayShlok(req, res) {
    const [rows] = await pool.execute(`
        SELECT s.id, s.title, s.sanskrit, s.hindi_meaning,
               s.english_meaning, s.reference, ds.day_of_week
        FROM daily_shloks ds
        JOIN shloks s ON s.id = ds.shlok_id
        WHERE ds.day_of_week =
            CASE
                WHEN DAYOFWEEK(UTC_TIMESTAMP() + INTERVAL 330 MINUTE) = 1
                THEN 7
                ELSE DAYOFWEEK(UTC_TIMESTAMP() + INTERVAL 330 MINUTE) - 1
            END
            AND s.is_active = 1
        LIMIT 1
    `);
    res.json({ shlok: rows[0] || null });
}
export async function preferences(req, res) {
    if (req.method === 'GET') {
        const [rows] = await pool.execute(
            'SELECT * FROM user_preferences WHERE user_id = ?',
            [req.user.id]
        );
        return res.json({ preferences: rows[0] || null });
    }
    const { selectedGodId, bellEnabled, japMode } = req.body;
    await pool.execute(`
        INSERT INTO user_preferences
        (user_id, selected_god_id, bell_enabled, jap_mode)
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
        selected_god_id = VALUES(selected_god_id),
        bell_enabled = VALUES(bell_enabled),
        jap_mode = VALUES(jap_mode)
    `, [
        req.user.id,
        selectedGodId || null,
        bellEnabled === false ? 0 : 1,
        japMode === 'AUTO' ? 'AUTO' : 'MANUAL'
    ]);
    const [rows] = await pool.execute(
        'SELECT * FROM user_preferences WHERE user_id = ?',
        [req.user.id]
    );
    res.json({ preferences: rows[0] });
}
export async function addCustomImage(req, res) {
    const { imageUrl, imageName } = req.body;
    if (
        !imageUrl ||
        typeof imageUrl !== 'string' ||
        (!imageUrl.startsWith('http://') &&
         !imageUrl.startsWith('https://'))
    ) {
        return res.status(400).json({
            message: 'A valid public image URL is required.'
        });
    }
    const [result] = await pool.execute(
        `INSERT INTO user_custom_images
        (user_id, image_url, image_name)
        VALUES (?, ?, ?)`,
        [req.user.id, imageUrl, imageName || null]
    );
    res.status(201).json({
        id: result.insertId,
        imageUrl,
        message: 'Image URL saved. Cloudinary upload can be added later.'
    });
}
