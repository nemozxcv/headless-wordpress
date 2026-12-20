<?php
/**
 * Plugin Name: Full Stack Headless Core
 * Description: Hybrid Headless WordPress integration for Next.js, React, Gutenberg, ACF and Elementor.
 * Version: 0.3.0
 * Author: Full Stack Digitals
 * Text Domain: full-stack-headless-core
 */

if (!defined('ABSPATH')) {
    exit;
}

define('FHC_VERSION', '0.3.0');
define('FHC_PLUGIN_FILE', __FILE__);

/** Return public post types that can have public frontend URLs. */
function fhc_get_public_post_type_objects(): array {
    $objects = get_post_types(
        [
            'public' => true,
            'publicly_queryable' => true,
        ],
        'objects'
    );

    unset($objects['attachment'], $objects['nav_menu_item'], $objects['revision']);

    return apply_filters('fhc_public_post_type_objects', $objects);
}

/** Register the framework's example Project post type. */
function fhc_register_post_types(): void {
    if (post_type_exists('project')) {
        return;
    }

    register_post_type('project', [
        'labels' => [
            'name' => 'Projects',
            'singular_name' => 'Project',
            'add_new_item' => 'Add New Project',
            'edit_item' => 'Edit Project',
        ],
        'public' => true,
        'publicly_queryable' => true,
        'show_ui' => true,
        'show_in_rest' => true,
        'show_in_graphql' => true,
        'graphql_single_name' => 'project',
        'graphql_plural_name' => 'projects',
        'has_archive' => true,
        'rewrite' => ['slug' => 'projects'],
        'supports' => [
            'title', 'editor', 'excerpt', 'thumbnail', 'author', 'revisions',
        ],
    ]);
}
add_action('init', 'fhc_register_post_types', 5);

/** Register primary and footer menu locations. */
function fhc_register_menu_locations(): void {
    register_nav_menus([
        'primary_menu' => __('Primary Navigation', 'full-stack-headless-core'),
        'footer' => __('Footer Navigation', 'full-stack-headless-core'),
    ]);
}
add_action('after_setup_theme', 'fhc_register_menu_locations', 20);

/** Register renderer metadata on all publicly queryable post types. */
function fhc_register_renderer_metadata(): void {
    foreach (array_keys(fhc_get_public_post_type_objects()) as $post_type) {
        register_post_meta($post_type, '_fhc_renderer', [
            'type' => 'string',
            'single' => true,
            'default' => 'react',
            'show_in_rest' => true,
            'sanitize_callback' => 'sanitize_key',
            'auth_callback' => static function ($allowed, $meta_key, $post_id) {
                return current_user_can('edit_post', $post_id);
            },
        ]);
    }
}
add_action('init', 'fhc_register_renderer_metadata', 30);

/** Add the Headless Rendering editor panel to public content types. */
function fhc_add_renderer_meta_boxes(): void {
    foreach (array_keys(fhc_get_public_post_type_objects()) as $post_type) {
        add_meta_box(
            'fhc-renderer',
            __('Headless Rendering', 'full-stack-headless-core'),
            'fhc_renderer_meta_box_html',
            $post_type,
            'side',
            'high'
        );
    }
}
add_action('add_meta_boxes', 'fhc_add_renderer_meta_boxes');

function fhc_renderer_meta_box_html(WP_Post $post): void {
    wp_nonce_field('fhc_save_renderer', 'fhc_renderer_nonce');

    $renderer = get_post_meta($post->ID, '_fhc_renderer', true) ?: 'react';
    $options = [
        'react' => __('React / Next.js', 'full-stack-headless-core'),
        'gutenberg' => __('Gutenberg / React', 'full-stack-headless-core'),
        'elementor' => __('Elementor / WordPress', 'full-stack-headless-core'),
    ];
    ?>
    <p><label for="fhc_renderer"><?php esc_html_e('Select rendering engine', 'full-stack-headless-core'); ?></label></p>
    <select id="fhc_renderer" name="fhc_renderer" style="width:100%;">
        <?php foreach ($options as $value => $label) : ?>
            <option value="<?php echo esc_attr($value); ?>" <?php selected($renderer, $value); ?>>
                <?php echo esc_html($label); ?>
            </option>
        <?php endforeach; ?>
    </select>
    <p class="description">
        <?php esc_html_e('React and Gutenberg pages use Next.js. Elementor pages use the native WordPress renderer.', 'full-stack-headless-core'); ?>
    </p>
    <?php
}

function fhc_save_renderer(int $post_id): void {
    if (!isset($_POST['fhc_renderer_nonce'])) {
        return;
    }

    $nonce = sanitize_text_field(wp_unslash($_POST['fhc_renderer_nonce']));
    if (!wp_verify_nonce($nonce, 'fhc_save_renderer')) {
        return;
    }

    if ((defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) || wp_is_post_revision($post_id)) {
        return;
    }

    if (!current_user_can('edit_post', $post_id) || !isset($_POST['fhc_renderer'])) {
        return;
    }

    $renderer = sanitize_key(wp_unslash($_POST['fhc_renderer']));
    $allowed = ['react', 'gutenberg', 'elementor'];

    if (in_array($renderer, $allowed, true)) {
        update_post_meta($post_id, '_fhc_renderer', $renderer);
    }
}
add_action('save_post', 'fhc_save_renderer');

/** Register an ACF field group using ACF Free-compatible field types. */
function fhc_register_acf_field_groups(): void {
    if (!function_exists('acf_add_local_field_group')) {
        return;
    }

    $fields = [
        [
            'key' => 'field_fhc_hero_eyebrow',
            'label' => 'Hero Eyebrow',
            'name' => 'hero_eyebrow',
            'type' => 'text',
            'instructions' => 'Small label above the hero heading.',
            'graphql_field_name' => 'heroEyebrow',
        ],
        [
            'key' => 'field_fhc_hero_title',
            'label' => 'Hero Title',
            'name' => 'hero_title',
            'type' => 'text',
            'graphql_field_name' => 'heroTitle',
        ],
        [
            'key' => 'field_fhc_hero_description',
            'label' => 'Hero Description',
            'name' => 'hero_description',
            'type' => 'textarea',
            'rows' => 4,
            'graphql_field_name' => 'heroDescription',
        ],
        [
            'key' => 'field_fhc_hero_image_url',
            'label' => 'Hero Image URL',
            'name' => 'hero_image_url',
            'type' => 'url',
            'instructions' => 'Paste a full image URL from the WordPress Media Library.',
            'graphql_field_name' => 'heroImageUrl',
        ],
        [
            'key' => 'field_fhc_hero_button_text',
            'label' => 'Hero Button Text',
            'name' => 'hero_button_text',
            'type' => 'text',
            'graphql_field_name' => 'heroButtonText',
        ],
        [
            'key' => 'field_fhc_hero_button_url',
            'label' => 'Hero Button URL',
            'name' => 'hero_button_url',
            'type' => 'url',
            'graphql_field_name' => 'heroButtonUrl',
        ],
        [
            'key' => 'field_fhc_intro_title',
            'label' => 'Introduction Heading',
            'name' => 'intro_title',
            'type' => 'text',
            'graphql_field_name' => 'introTitle',
        ],
        [
            'key' => 'field_fhc_intro_content',
            'label' => 'Introduction Content',
            'name' => 'intro_content',
            'type' => 'textarea',
            'rows' => 5,
            'graphql_field_name' => 'introContent',
        ],
    ];

    acf_add_local_field_group([
        'key' => 'group_fhc_page_sections',
        'title' => 'HeadlessWP — Page Sections',
        'show_in_graphql' => true,
        'graphql_field_name' => 'headlessPageFields',
        'map_graphql_types_from_location_rules' => 1,
        'fields' => $fields,
        'location' => [
            [[ 'param' => 'post_type', 'operator' => '==', 'value' => 'page' ]],
            [[ 'param' => 'post_type', 'operator' => '==', 'value' => 'post' ]],
            [[ 'param' => 'post_type', 'operator' => '==', 'value' => 'project' ]],
        ],
        'position' => 'normal',
        'style' => 'default',
        'label_placement' => 'top',
        'instruction_placement' => 'label',
        'active' => true,
    ]);
}
add_action('acf/include_fields', 'fhc_register_acf_field_groups');

/** Add a field only when ACF is active. */
function fhc_acf_value(string $field_name, int $post_id) {
    if (!function_exists('get_field')) {
        return null;
    }

    return get_field($field_name, $post_id);
}

/** Convert parsed Gutenberg blocks into a safe, renderer-friendly structure. */
function fhc_normalize_block(array $block): array {
    $block_name = !empty($block['blockName']) ? (string) $block['blockName'] : 'core/freeform';
    $inner_html = isset($block['innerHTML']) ? (string) $block['innerHTML'] : '';
    $inner_blocks = [];

    if (!empty($block['innerBlocks']) && is_array($block['innerBlocks'])) {
        foreach ($block['innerBlocks'] as $child) {
            if (is_array($child)) {
                $inner_blocks[] = fhc_normalize_block($child);
            }
        }
    }

    return [
        'name' => $block_name,
        'attributes' => isset($block['attrs']) && is_array($block['attrs']) ? $block['attrs'] : new stdClass(),
        'text' => trim(wp_strip_all_tags($inner_html)),
        'html' => wp_kses_post(render_block($block)),
        'innerBlocks' => $inner_blocks,
    ];
}

/** Return parsed Gutenberg blocks for a post. */
function fhc_get_blocks(WP_Post $post): array {
    if (!function_exists('parse_blocks')) {
        return [];
    }

    $parsed = parse_blocks($post->post_content);
    $blocks = [];

    foreach ($parsed as $block) {
        if (is_array($block) && !empty($block['blockName'])) {
            $blocks[] = fhc_normalize_block($block);
        }
    }

    return $blocks;
}

/** Register framework REST endpoints. */
function fhc_register_rest_routes(): void {
    register_rest_route('headless/v1', '/status', [
        'methods' => WP_REST_Server::READABLE,
        'callback' => 'fhc_get_framework_status',
        'permission_callback' => '__return_true',
    ]);

    register_rest_route('headless/v1', '/routes', [
        'methods' => WP_REST_Server::READABLE,
        'callback' => 'fhc_get_route_manifest',
        'permission_callback' => '__return_true',
    ]);

    register_rest_route('headless/v1', '/content-types', [
        'methods' => WP_REST_Server::READABLE,
        'callback' => 'fhc_get_content_types',
        'permission_callback' => '__return_true',
    ]);

    register_rest_route('headless/v1', '/content', [
        'methods' => WP_REST_Server::READABLE,
        'callback' => 'fhc_get_content_by_uri',
        'permission_callback' => '__return_true',
        'args' => [
            'uri' => [
                'required' => true,
                'sanitize_callback' => 'sanitize_text_field',
            ],
        ],
    ]);
}
add_action('rest_api_init', 'fhc_register_rest_routes');

function fhc_get_framework_status(): WP_REST_Response {
    return rest_ensure_response([
        'name' => 'Full Stack Headless Core',
        'version' => FHC_VERSION,
        'wordpress' => get_bloginfo('version'),
        'graphql_available' => function_exists('register_graphql_field'),
        'acf_available' => function_exists('get_field'),
        'elementor_available' => did_action('elementor/loaded') > 0,
        'public_content_types' => count(fhc_get_public_post_type_objects()),
        'status' => 'active',
    ]);
}

function fhc_get_content_types(): WP_REST_Response {
    $types = [];

    foreach (fhc_get_public_post_type_objects() as $slug => $object) {
        $types[] = [
            'name' => $slug,
            'label' => $object->labels->name ?? $object->label,
            'singularLabel' => $object->labels->singular_name ?? $object->label,
            'hierarchical' => (bool) $object->hierarchical,
            'graphqlEnabled' => !empty($object->show_in_graphql),
            'hasArchive' => (bool) $object->has_archive,
        ];
    }

    return rest_ensure_response([
        'count' => count($types),
        'contentTypes' => $types,
    ]);
}

function fhc_get_route_manifest(): WP_REST_Response {
    $post_types = array_keys(fhc_get_public_post_type_objects());
    $posts = get_posts([
        'post_type' => $post_types,
        'post_status' => 'publish',
        'posts_per_page' => 500,
        'orderby' => 'modified',
        'order' => 'DESC',
        'suppress_filters' => false,
    ]);

    $routes = [];

    foreach ($posts as $post) {
        $permalink = get_permalink($post);
        $path = wp_parse_url($permalink, PHP_URL_PATH);
        $post_type = get_post_type_object($post->post_type);

        if (!$path || !$post_type) {
            continue;
        }

        $routes[] = [
            'id' => $post->ID,
            'type' => $post->post_type,
            'typeLabel' => $post_type->labels->singular_name ?? $post_type->label,
            'slug' => $post->post_name,
            'path' => $path,
            'renderer' => get_post_meta($post->ID, '_fhc_renderer', true) ?: 'react',
            'modified' => get_post_modified_time('c', true, $post),
        ];
    }

    return rest_ensure_response([
        'framework' => 'Full Stack Headless Core',
        'version' => FHC_VERSION,
        'routesCount' => count($routes),
        'routes' => $routes,
    ]);
}

/** Resolve a public published post using its frontend URI. */
function fhc_get_content_by_uri(WP_REST_Request $request) {
    $raw_uri = (string) $request->get_param('uri');
    $path = wp_parse_url($raw_uri, PHP_URL_PATH);

    if (!$path || !str_starts_with($path, '/') || str_contains($path, '..')) {
        return new WP_Error('fhc_invalid_uri', 'A valid absolute content path is required.', ['status' => 400]);
    }

    $post_types = array_keys(fhc_get_public_post_type_objects());
    $post_id = url_to_postid(home_url($path));
    $post = $post_id ? get_post($post_id) : null;

    if (!$post) {
        $post = get_page_by_path(trim(rawurldecode($path), '/'), OBJECT, $post_types);
    }

    if (!$post || $post->post_status !== 'publish' || !in_array($post->post_type, $post_types, true)) {
        return new WP_Error('fhc_content_not_found', 'Published content was not found.', ['status' => 404]);
    }

    $post_type = get_post_type_object($post->post_type);
    $permalink = get_permalink($post);
    $canonical_path = wp_parse_url($permalink, PHP_URL_PATH) ?: $path;
    $hero_image_url = fhc_acf_value('hero_image_url', $post->ID);

    $response = [
        'id' => $post->ID,
        'type' => $post->post_type,
        'typeLabel' => $post_type ? ($post_type->labels->singular_name ?? $post_type->label) : ucfirst($post->post_type),
        'title' => get_the_title($post),
        'uri' => $canonical_path,
        'content' => apply_filters('the_content', $post->post_content),
        'excerpt' => get_the_excerpt($post),
        'date' => get_post_time('c', false, $post),
        'modified' => get_post_modified_time('c', true, $post),
        'renderer' => get_post_meta($post->ID, '_fhc_renderer', true) ?: 'react',
        'featuredImage' => get_the_post_thumbnail_url($post, 'full') ?: null,
        'blocks' => fhc_get_blocks($post),
        'sections' => [
            'hero' => [
                'eyebrow' => fhc_acf_value('hero_eyebrow', $post->ID) ?: '',
                'title' => fhc_acf_value('hero_title', $post->ID) ?: '',
                'description' => fhc_acf_value('hero_description', $post->ID) ?: '',
                'imageUrl' => esc_url_raw((string) $hero_image_url),
                'buttonText' => fhc_acf_value('hero_button_text', $post->ID) ?: '',
                'buttonUrl' => esc_url_raw((string) fhc_acf_value('hero_button_url', $post->ID)),
            ],
            'intro' => [
                'title' => fhc_acf_value('intro_title', $post->ID) ?: '',
                'content' => fhc_acf_value('intro_content', $post->ID) ?: '',
            ],
        ],
    ];

    return rest_ensure_response($response);
}

/** Expose the React renderer field to the built-in WPGraphQL content types. */
function fhc_register_graphql_fields(): void {
    if (!function_exists('register_graphql_field')) {
        return;
    }

    foreach (['Page', 'Post', 'Project'] as $type) {
        register_graphql_field($type, 'headlessRenderer', [
            'type' => 'String',
            'description' => 'Frontend rendering engine assigned to this content.',
            'resolve' => static function ($post) {
                return get_post_meta($post->ID, '_fhc_renderer', true) ?: 'react';
            },
        ]);
    }
}
add_action('graphql_register_types', 'fhc_register_graphql_fields');

function fhc_activate(): void {
    fhc_register_post_types();
    flush_rewrite_rules();
}
register_activation_hook(FHC_PLUGIN_FILE, 'fhc_activate');

function fhc_deactivate(): void {
    flush_rewrite_rules();
}
register_deactivation_hook(FHC_PLUGIN_FILE, 'fhc_deactivate');
