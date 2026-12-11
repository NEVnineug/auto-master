<?php
// Copy to config.php on the server and fill in. config.php must NOT be committed.
return [
    'mail_to'   => 'info@auto-master.in.ua',
    'mail_from' => 'no-reply@auto-master.in.ua',
    'tg_token'  => '',                       // Telegram bot token (optional)
    'tg_chats'  => ['slus' => '', 'kuz' => '', 'default' => ''], // chat ids per workshop
];
