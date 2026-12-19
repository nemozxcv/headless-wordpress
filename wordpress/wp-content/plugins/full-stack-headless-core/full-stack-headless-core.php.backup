<?php
/**
 * Plugin Name: Full Stack Headless Core
 * Description: Hybrid Headless WordPress framework for React, Next.js, Gutenberg and Elementor.
 * Version: 0.1.0
 * Author: Full Stack Digitals
 * Text Domain: full-stack-headless-core
 */

if (!defined('ABSPATH')) {
    exit;
}

define('FHC_VERSION', '0.1.0');
define('FHC_PLUGIN_FILE', __FILE__);

/**
 * 1. Register custom post types.
 */
function fhc_register_post_types(): void {

    register_post_type('project', [
        'labels' => [
            'name' => 'Projects',
            'singular_name' => 'Project',
            'add_new_item' => 'Add New Project',
            'edit_item' => 'Edit Project',
        ],

        'public' => true,
        'show_ui' => true,
        'show_in_rest' => true,
        'show_in_graphql' => true,

        'graphql_single_name' => 'project',
        'graphql_plural_name' => 'projects',

        'has_archive' => true,
        'rewrite' => [
            'slug' => 'projects',
        ],

        'supports' => [
            'title',
            'editor',
            'excerpt',
            'thumbnail',
            'author',
            'revisions',
        ],
    ]);
}
add_action('init', 'fhc_register_post_types', 5);


/**
 * 2. Register rendering metadata.
 */
function fhc_register_metadata(): void {

    $post_types = [
        'page',
        'post',
        'project',
    ];

    foreach ($post_types as $post_type) {

        register_post_meta($post_type, '_fhc_renderer', [
            'type' => 'string',
            'single' => true,
            'default' => 'react',
            'show_in_rest' => true,

            'sanitize_callback' => 'sanitize_key',

            'auth_callback' => function (
                $allowed,
                $meta_key,
                $post_id
            ) {
                return current_user_can('edit_post', $post_id);
            },
        ]);
    }
}
add_action('init', 'fhc_register_metadata', 10);


/**
 * 3. Add rendering settings to the editor.
 */
function fhc_add_renderer_meta_box(): void {

    $post_types = [
        'page',
        'post',
        'project',
    ];

    foreach ($post_types as $post_type) {

        add_meta_box(
            'fhc-renderer',
            'Headless Rendering',
            'fhc_renderer_meta_box_html',
            $post_type,
            'side',
            'high'
        );
    }
}

add_action('add_meta_boxes', 'fhc_add_renderer_meta_box');


/**
 * Display rendering options.
 */
function fhc_renderer_meta_box_html(WP_Post $post): void {

    wp_nonce_field(
        'fhc_save_renderer',
        'fhc_renderer_nonce'
    );

    $renderer = get_post_meta(
        $post->ID,
        '_fhc_renderer',
        true
    );

    if (!$renderer) {
        $renderer = 'react';
    }

    $options = [
        'react' => 'React / Next.js',
        'gutenberg' => 'Gutenberg / React',
        'elementor' => 'Elementor / WordPress',
    ];

    ?>
    <p>
        <label for="fhc_renderer">
            Select rendering engine
        </label>
    </p>

    <select
        id="fhc_renderer"
        name="fhc_renderer"
        style="width:100%;"
    >
        <?php foreach ($options as $value => $label): ?>

            <option
                value="<?php echo esc_attr($value); ?>"
                <?php selected($renderer, $value); ?>
            >
                <?php echo esc_html($label); ?>
            </option>

        <?php endforeach; ?>

    </select>

    <p class="description">
        Controls which frontend engine renders this page.
    </p>
    <?php
}


/**
 * 4. Save rendering selection.
 */
function fhc_save_renderer(int $post_id): void {

    if (!isset($_POST['fhc_renderer_nonce'])) {
        return;
    }

    $nonce = sanitize_text_field(
        wp_unslash($_POST['fhc_renderer_nonce'])
    );

    if (!wp_verify_nonce($nonce, 'fhc_save_renderer')) {
        return;
    }

    if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) {
        return;
    }

    if (wp_is_post_revision($post_id)) {
        return;
    }

    if (!current_user_can('edit_post', $post_id)) {
        return;
    }

    if (!isset($_POST['fhc_renderer'])) {
        return;
    }

    $renderer = sanitize_key(
        wp_unslash($_POST['fhc_renderer'])
    );

    $allowed_renderers = [
        'react',
        'gutenberg',
        'elementor',
    ];

    if (!in_array($renderer, $allowed_renderers, true)) {
        return;
    }

    update_post_meta(
        $post_id,
        '_fhc_renderer',
        $renderer
    );
}

add_action('save_post', 'fhc_save_renderer');


/**
 * 5. Expose rendering information through WPGraphQL.
 */
function fhc_register_graphql_fields(): void {

    if (!function_exists('register_graphql_field')) {
        return;
    }

    $graphql_types = [
        'Page',
        'Post',
        'Project',
    ];

    foreach ($graphql_types as $type) {

        register_graphql_field(
            $type,
            'headlessRenderer',
            [
                'type' => 'String',

                'description' =>
                    'Frontend rendering engine assigned to this content.',

                'resolve' => function ($post) {

                    return get_post_meta(
                        $post->ID,
                        '_fhc_renderer',
                        true
                    ) ?: 'react';
                },
            ]
        );
    }
}

add_action(
    'graphql_register_types',
    'fhc_register_graphql_fields'
);


/**
 * 6. Register public route registry.
 */
function fhc_register_routes_endpoint(): void {

    register_rest_route(
        'headless/v1',
        '/routes',
        [
            'methods' => WP_REST_Server::READABLE,

            'callback' => 'fhc_get_route_manifest',

            'permission_callback' => '__return_true',
        ]
    );

    register_rest_route(
        'headless/v1',
        '/status',
        [
            'methods' => WP_REST_Server::READABLE,

            'callback' => 'fhc_get_framework_status',

            'permission_callback' => '__return_true',
        ]
    );
}

add_action('rest_api_init', 'fhc_register_routes_endpoint');


/**
 * 7. Return published public routes.
 */
function fhc_get_route_manifest(
    WP_REST_Request $request
): WP_REST_Response {

    $posts = get_posts([
        'post_type' => [
            'page',
            'post',
            'project',
        ],

        'post_status' => 'publish',

        'posts_per_page' => 500,

        'orderby' => 'modified',
        'order' => 'DESC',
    ]);

    $routes = [];

    foreach ($posts as $post) {

        if (!is_post_type_viewable($post->post_type)) {
            continue;
        }

        $permalink = get_permalink($post);

        $path = wp_parse_url(
            $permalink,
            PHP_URL_PATH
        );

        if (!$path) {
            continue;
        }

        $routes[] = [
            'id' => $post->ID,

            'type' => $post->post_type,

            'slug' => $post->post_name,

            'path' => $path,

            'renderer' => get_post_meta(
                $post->ID,
                '_fhc_renderer',
                true
            ) ?: 'react',

            'modified' => get_post_modified_time(
                'c',
                true,
                $post
            ),
        ];
    }

    return rest_ensure_response([
        'framework' => 'Full Stack Headless Core',

        'version' => FHC_VERSION,

        'routes_count' => count($routes),

        'routes' => $routes,
    ]);
}


/**
 * 8. Framework status endpoint.
 */
function fhc_get_framework_status(): WP_REST_Response {

    return rest_ensure_response([
        'name' => 'Full Stack Headless Core',

        'version' => FHC_VERSION,

        'wordpress' => get_bloginfo('version'),

        'graphql_available' => function_exists(
            'register_graphql_field'
        ),

        'acf_available' => function_exists('get_field'),

        'elementor_available' => did_action(
            'elementor/loaded'
        ) > 0,

        'status' => 'active',
    ]);
}


/**
 * 9. Flush rewrite rules on activation/deactivation.
 */
function fhc_activate(): void {

    fhc_register_post_types();

    flush_rewrite_rules();
}

register_activation_hook(
    FHC_PLUGIN_FILE,
    'fhc_activate'
);


function fhc_deactivate(): void {

    flush_rewrite_rules();
}

register_deactivation_hook(
    FHC_PLUGIN_FILE,
    'fhc_deactivate'
);