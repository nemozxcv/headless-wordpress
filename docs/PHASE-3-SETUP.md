# HeadlessWP Phase 3 setup

This ZIP is an overlay update. Extract it into the existing `headlesswp` project root and choose **Replace** for the included files. It does not contain `.env`, `.env.local`, WordPress database volumes, `node_modules`, `.next`, or Git history.

## Included in this phase

- ACF field group registered from the Full Stack Headless Core plugin.
- Hero and introduction sections editable on Pages, Posts and Projects.
- WordPress-native Gutenberg block parsing and a React block renderer with rendered-HTML fallback.
- Public custom post type discovery.
- Generic React template for custom post types.
- Primary and footer menu locations, queried through WPGraphQL.
- Shared Next.js header and footer.
- REST endpoints: `/status`, `/routes`, `/content-types`, and `/content?uri=/your-path/`.

No additional WordPress plugin is required for Gutenberg block data in this phase. The Headless Core plugin parses blocks with WordPress and returns normalized block data through its own REST API.

## 1. Replace files

Extract the ZIP into:

`C:\Users\n3mov\Videos\Projects\headlesswp`

Allow replacement of the files included in the archive. Do not replace `.env` or `apps/web/.env.local`.

## 2. Refresh the WordPress plugin

From the project root in VS Code PowerShell:

```powershell
cd $HOME\Videos\Projects\headlesswp
docker compose exec wordpress php -l /var/www/html/wp-content/plugins/full-stack-headless-core/full-stack-headless-core.php
```

Then open WordPress Admin → Plugins. Deactivate and reactivate **Full Stack Headless Core** once, so its rewrite rules are refreshed. This does not delete content or database data.

## 3. Create the navigation menus

In WordPress Admin:

1. Open Appearance → Menus (or the Menus screen provided by the active theme).
2. Create a menu named `Main Navigation`.
3. Add pages or custom links.
4. Assign it to **Primary Navigation**.
5. Create a second menu named `Footer Navigation` and assign it to **Footer Navigation**.
6. Save both menus.

WPGraphQL only exposes menu items publicly when the menu is assigned to a registered menu location.

## 4. Configure ACF page sections

Open a Page, Post or Project. The plugin adds a **HeadlessWP — Page Sections** field group when ACF is active.

Fill in any of these fields:

- Hero Eyebrow
- Hero Title
- Hero Description
- Hero Image URL (paste the full URL from the Media Library)
- Hero Button Text
- Hero Button URL
- Introduction Heading
- Introduction Content

Save or update the content. The Next.js template renders the hero and introduction when values are present.

## 5. Verify REST endpoints

Open these URLs in the browser:

- `http://localhost:8080/wp-json/headless/v1/status`
- `http://localhost:8080/wp-json/headless/v1/content-types`
- `http://localhost:8080/wp-json/headless/v1/routes`
- `http://localhost:8080/wp-json/headless/v1/content?uri=/sample-page/`

The content endpoint returns only published content belonging to public, publicly queryable post types.

## 6. Verify ACF GraphQL fields

In GraphiQL, run:

```graphql
query HeadlessPageFieldsTest {
  pages(first: 5) {
    nodes {
      title
      headlessPageFields {
        heroEyebrow
        heroTitle
        heroDescription
        heroImageUrl
        heroButtonText
        heroButtonUrl
        introTitle
        introContent
      }
    }
  }
}
```

If the ACF group is not visible, confirm WPGraphQL for ACF is active, the plugin has been reactivated, and the field group has `Show in GraphQL` enabled (the plugin registers this setting).

## 7. Run Next.js

In one terminal, from the project root:

```powershell
docker compose up -d
```

In another terminal:

```powershell
cd $HOME\Videos\Projects\headlesswp\apps\web
npm run dev
```

Preview:

- `http://localhost:3000/`
- `http://localhost:3000/sample-page/`
- `http://localhost:3000/hello-world/`

## Notes and boundaries

- The Gutenberg renderer maps heading, paragraph, separator and spacer blocks directly to React. Other blocks use WordPress-rendered HTML as a compatibility fallback. This supports many core and plugin blocks without attempting to recreate every plugin's frontend behavior in React.
- ACF Repeater and Flexible Content fields require ACF Pro; this phase intentionally uses ACF Free-compatible fields.
- CPT discovery includes public post types registered by WordPress or other plugins. Unknown types use a generic React content template. CPT archive pages are not added automatically in this phase.
- Elementor pages still redirect to the WordPress origin locally. Same-domain edge routing is a later phase.
- Menu dropdown hierarchy is returned by WPGraphQL but this initial header renders items in a flat row. Nested dropdown UI can be added in a later UI phase.
