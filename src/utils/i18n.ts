import { AppLanguage } from '../types';

export const translations = {
  om: {
    // Nav
    nav_home: 'Mana',
    nav_library: 'Kuusaa',
    nav_favorites: 'Jaallataman',
    nav_settings: 'Qindaa\'ina',

    // Home
    home_title: 'Dhiheenyatti Kan Dhaggeeffatame',
    home_empty_title: 'Sirbi dhiheenyatti hin dhaggeeffatamne',
    home_empty_desc: 'Sirboonni ati dhaggeeffatte asitti mul\'atu. Kuusaa keessa seenii sirboota filadhu.',
    home_open_library: 'Kuusaa Sirbaa Bani',

    // Library Tabs
    tab_on_device: 'Moobaayila Keessa',
    tab_catalog: 'Kattaaloogii',
    tab_playlists: 'Tarree Sirbaa',

    // Common labels
    search_placeholder: 'Sirba, weellisaa ykn jechoota sirbaa barbaadi...',
    sort_by: 'Tartiiba',
    sort_title: 'Mata Dureedhaan (A-Z)',
    sort_artist: 'Weellisaadhaan (A-Z)',
    play: 'Taphachiisi',
    pause: 'Dhaabi',
    shuffle: 'Makaa',
    repeat_off: 'Irra hin deebi\'in',
    repeat_one: 'Sirba kana irra deebi\'i',
    repeat_all: 'Hunda irra deebi\'i',
    rescan: 'Irra deebii qori',
    scanning: 'Sirboota qoraa jira...',
    import_audio: 'Faayila Sirbaa Galchi',
    locate_file: 'Faayila Barbaadi',
    file_unavailable: 'Faayilli kun hin jiru',
    audio_unavailable: 'Sagaleen appii keessatti hin argamu.',
    no_audio_source: 'Maddi sagalee yeroo ammaa hin jiru. Jechoota sirbaa dubbisuu dandeessa.',
    external_link: 'Liinkii Alaa',
    open_external: 'Liinkii Alaa Bani',
    source_device: 'Moobaayila Keessa',
    source_catalog: 'Kattaaloogii',
    source_external: 'Liinkii Alaa',

    // Full Player
    lyrics_unavailable: 'Jechoonni sirbaa hin jiran',
    add_lyrics: 'Jechoota Galchi',
    sync_lyrics: 'Jechoota Qindeessi',
    font_size: 'Guddina Barreeffamaa',
    auto_scroll_paused: 'Wal-qindeessuun yeroodhaaf dhaabbateera',
    resume_scroll: 'Itti fufi',

    // Context Menu
    menu_add_to_playlist: 'Tarree sirbaatti dabali',
    menu_edit_lyrics: 'Jechoota sirbaa gulaali',
    menu_locate_file: 'Faayila bade barbaadi',
    menu_song_details: 'Odeeffannoo sirbaa',
    menu_share_lyrics: 'Jechoota sirbaa qoodi',

    // Playlists
    playlists_create: 'Tarree Haaraa Uumi',
    playlists_name_placeholder: 'Maqaa tarree sirbaa...',
    playlists_create_btn: 'Uumi',
    playlists_empty: 'Tarreen sirbaa hin jiru',
    playlists_empty_desc: 'Tarree sirbaa haaraa uumuun sirboota jaallattu bakka tokkotti walitti qabi.',
    playlists_song_count: 'sirboota',
    playlists_duplicate_warn: 'Sirbi kun duraanuu tarree kana keessa jira.',
    playlists_added_success: 'Sirbi tarree sirbaatti dabalameera.',
    playlists_removed_success: 'Sirbi tarree keessaa haqameera.',
    playlists_delete: 'Tarree sirbaa haqi',

    // Favorites
    favorites_title: 'Sirboota Jaallataman',
    favorites_empty: 'Sirbi jaallatame hin jiru',
    favorites_empty_desc: 'Mallattoo onnee cuqaasuun sirboota jaallattu asitti walitti qabadhu.',

    // Settings
    settings_title: 'Qindaa\'ina',
    settings_section_appearance: 'Bifa & Afaan',
    settings_language: 'Afaan Appii',
    settings_theme: 'Bifa (Theme)',
    settings_theme_dark: 'Dukkana (Dark)',
    settings_theme_light: 'Ifa (Light)',
    settings_section_music: 'Qorannoo Muuziqaa',
    settings_rescan_music: 'Sirboota Moobaayilaa Qori',
    settings_rescan_desc: 'Sirboota haaraa moobaayila kee keessatti argaman qora.',
    settings_manage_access: 'Hayyama Muuziqaa',
    settings_manage_access_desc: 'Hayyama faayiloota sagalee moobaayila keetii ilaali.',
    settings_section_data: 'Daataa & Baakaappii',
    settings_clear_history: 'Seenaa Dhaggeeffannoo Haqi',
    settings_clear_favorites: 'Sirboota Jaallataman Haqi',
    settings_clear_playlists: 'Tarreewwan Sirbaa Haqi',
    settings_clear_lyrics: 'Jechoota Dhuunfaa Haqi',
    settings_export_lyrics: 'Jechoota Dhuunfaa Baasi (Export)',
    settings_export_playlists: 'Tarreewwan Sirbaa Baasi (Export)',
    settings_full_backup: 'Baakaappii Guutuu Baasi',
    settings_restore_backup: 'Baakaappii Deebisi (Restore)',

    // Dialogs & Confirmations
    confirm_title: 'Mirkaneessi',
    confirm_btn: 'Eeyyee, Haqi',
    cancel_btn: 'Haqi/Dhiisi',
    save_btn: 'Olkaayi',
    close_btn: 'Cufi',
    clear_history_warning: 'Kun seenaa sirboota dhiheenyatti dhaggeeffatamanii qofa haqa. Sirboonni, jaallataman, fi tarreewwan kee hin haqaman.',
    clear_favs_warning: 'Kun sirboota jaallataman keessaa qofa haqa. Faayiloonni sirbaa fi jechoonni hin haqaman.',
    clear_playlists_warning: 'Kun tarreewwan sirbaa kee haqa. Faayiloonni sagalee fi jechoonni kee hin tuqaman.',
    clear_lyrics_warning: 'Kun jechoota dhuunfaa ati barreessite ykn sirreessite qofa haqa. Faayiloonni sagalee hin tuqaman.',

    // Welcome Screen
    welcome_title: 'Baga Nagaan Dhuftan!',
    welcome_subtitle: 'OromoLyrics 2.0 — Appii sirbootaa fi jechoota sirbaa Afaan Oromoo isa ammayyaa fi qulqulluu.',
    welcome_perm_title: 'Hayyama Muuziqaa',
    welcome_perm_desc: 'Sirboota bilbila kee keessa jiran taphachiisuuf hayyama faayila sagalee nu barbaachisa.',
    welcome_grant_btn: 'Hayyami & Itti Fufi',
    welcome_skip_btn: 'Booda Itti Fufi',
    welcome_scanning_text: 'Sirboota bilbila kee keessaa barbaadaa jira...',

    // Lyrics Editor / Sync
    sync_editor_title: 'Jechoota Qindeessi & Sirreessi',
    sync_live_preview: 'Taphachiisa Qindeessaa',
    sync_timestamp_next: 'Sanyiin Itti Aanu Galchi (Timestamp)',
    sync_offset_back: '-0.5s',
    sync_offset_forward: '+0.5s',
    sync_manual_tab: 'Barreeffama Dhuunfaa',
    sync_lrc_import_tab: 'LRC Galchi',
    sync_save_success: 'Jechoonni sirbaa dhuunfaa milkaa\'inaan olkaayameera.',
    sync_unmatched_lrc: 'Faayila LRC sirba kanaan wal hin simne. Maaloo sirba sirrii filadhu.',
  },
  en: {
    // Nav
    nav_home: 'Home',
    nav_library: 'Library',
    nav_favorites: 'Favorites',
    nav_settings: 'Settings',

    // Home
    home_title: 'Recently Played',
    home_empty_title: 'No recently played songs',
    home_empty_desc: 'Songs you listen to will appear here. Open the Library to discover songs and lyrics.',
    home_open_library: 'Open Music Library',

    // Library Tabs
    tab_on_device: 'On device',
    tab_catalog: 'Catalog',
    tab_playlists: 'Playlists',

    // Common labels
    search_placeholder: 'Search song title, artist, or lyrics...',
    sort_by: 'Sort by',
    sort_title: 'Title (A-Z)',
    sort_artist: 'Artist (A-Z)',
    play: 'Play',
    pause: 'Pause',
    shuffle: 'Shuffle',
    repeat_off: 'Repeat off',
    repeat_one: 'Repeat one song',
    repeat_all: 'Repeat list',
    rescan: 'Rescan library',
    scanning: 'Scanning audio files...',
    import_audio: 'Import Audio File',
    locate_file: 'Locate file',
    file_unavailable: 'File unavailable',
    audio_unavailable: 'Audio unavailable in the app.',
    no_audio_source: 'No audio source is currently available. You can still read the lyrics.',
    external_link: 'External link',
    open_external: 'Open External Link',
    source_device: 'On device',
    source_catalog: 'Catalog',
    source_external: 'External link',

    // Full Player
    lyrics_unavailable: 'Lyrics unavailable',
    add_lyrics: 'Add lyrics',
    sync_lyrics: 'Sync lyrics',
    font_size: 'Lyrics Size',
    auto_scroll_paused: 'Auto-scroll paused',
    resume_scroll: 'Resume',

    // Context Menu
    menu_add_to_playlist: 'Add to playlist',
    menu_edit_lyrics: 'Edit personal lyrics',
    menu_locate_file: 'Locate missing file',
    menu_song_details: 'Song details',
    menu_share_lyrics: 'Share lyrics',

    // Playlists
    playlists_create: 'Create Playlist',
    playlists_name_placeholder: 'Playlist name...',
    playlists_create_btn: 'Create',
    playlists_empty: 'No playlists yet',
    playlists_empty_desc: 'Create your first playlist and collect your favorite songs in one place.',
    playlists_song_count: 'songs',
    playlists_duplicate_warn: 'Song is already in that playlist.',
    playlists_added_success: 'Song added to playlist.',
    playlists_removed_success: 'Song removed from playlist.',
    playlists_delete: 'Delete playlist',

    // Favorites
    favorites_title: 'Favorites',
    favorites_empty: 'No favorite songs yet',
    favorites_empty_desc: 'Tap the heart icon on any song to add it to your favorites list.',

    // Settings
    settings_title: 'Settings',
    settings_section_appearance: 'Appearance & Language',
    settings_language: 'App Language',
    settings_theme: 'Theme',
    settings_theme_dark: 'Dark (Default)',
    settings_theme_light: 'Light',
    settings_section_music: 'Music & Storage',
    settings_rescan_music: 'Rescan local music',
    settings_rescan_desc: 'Check device storage for newly added audio tracks.',
    settings_manage_access: 'Music Permissions',
    settings_manage_access_desc: 'View audio file access and storage settings.',
    settings_section_data: 'Data & Backup',
    settings_clear_history: 'Clear Recently Played',
    settings_clear_favorites: 'Clear Favorites',
    settings_clear_playlists: 'Clear Playlists',
    settings_clear_lyrics: 'Clear Personal Lyrics',
    settings_export_lyrics: 'Export Personal Lyrics',
    settings_export_playlists: 'Export Playlists',
    settings_full_backup: 'Complete Backup',
    settings_restore_backup: 'Restore Backup',

    // Dialogs & Confirmations
    confirm_title: 'Confirm Action',
    confirm_btn: 'Yes, Clear',
    cancel_btn: 'Cancel',
    save_btn: 'Save',
    close_btn: 'Close',
    clear_history_warning: 'This will only clear your playback history. Your songs, favorites, and playlists will remain safe.',
    clear_favs_warning: 'This will only remove songs from Favorites. Your songs and lyrics will not be deleted.',
    clear_playlists_warning: 'This will delete your playlists. Original audio files, favorites, and lyrics will not be affected.',
    clear_lyrics_warning: 'This will only clear personal lyrics you added or edited. Audio files will never be touched.',

    // Welcome Screen
    welcome_title: 'Welcome to OromoLyrics 2.0',
    welcome_subtitle: 'A clean, modern Afaan Oromoo music player with synchronized lyrics and catalog discovery.',
    welcome_perm_title: 'Local Music Access',
    welcome_perm_desc: 'To play audio files on your phone, we need permission to read audio files from your device.',
    welcome_grant_btn: 'Allow Access & Scan',
    welcome_skip_btn: 'Continue to App',
    welcome_scanning_text: 'Scanning music on your phone...',

    // Lyrics Editor / Sync
    sync_editor_title: 'Synchronize & Edit Lyrics',
    sync_live_preview: 'Live Preview',
    sync_timestamp_next: 'Timestamp next line',
    sync_offset_back: '-0.5s',
    sync_offset_forward: '+0.5s',
    sync_manual_tab: 'Manual Text',
    sync_lrc_import_tab: 'Import .LRC File',
    sync_save_success: 'Personal lyrics saved successfully.',
    sync_unmatched_lrc: 'Imported LRC could not be matched automatically. Please select the target song.',
  },
};

export function t(lang: AppLanguage, key: keyof typeof translations.en): string {
  return translations[lang]?.[key] || translations.en[key] || key;
}
