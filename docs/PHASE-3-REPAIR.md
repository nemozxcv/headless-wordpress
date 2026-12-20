# HeadlessWP Phase 3 repair overlay

This overlay restores a consistent Phase 3 frontend data contract.

## Why this update is required

A later manual replacement of `src/lib/wordpress/client.ts` removed exports still imported by the Phase 3 homepage and site shell:

- `getWordPressContentTypes`
- `getWordPressNavigation`
- `getWordPressHomeData`
- `getWordPressContentByUri`

The Phase 3 plugin exposes a REST content endpoint that returns content types, Gutenberg blocks, ACF sections, featured images, and renderer mode. This overlay restores the matching REST-based client and matching templates. WPGraphQL remains used for homepage lists and navigation.

## Install

Extract this ZIP into the existing `headlesswp` project root and replace the included files.

Do not replace `.env`, `.env.local`, the database volume, `node_modules`, `.next`, or `.git`.

Check `apps/web/.env.local` contains:

```env
WORDPRESS_GRAPHQL_URL=http://localhost:8080/graphql
WORDPRESS_REST_URL=http://localhost:8080/wp-json
WORDPRESS_FRONTEND_URL=http://localhost:8080
WORDPRESS_ADMIN_URL=http://localhost:8080/wp-admin
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## Verify WordPress endpoints

- `http://localhost:8080/wp-json/headless/v1/status`
- `http://localhost:8080/wp-json/headless/v1/content-types`
- `http://localhost:8080/wp-json/headless/v1/content?uri=%2Fprojects%2Fheadlesswp-demo-project%2F`

## Start frontend

From `apps/web`:

```powershell
npm run dev
```

## Menus

The plugin registers `Primary Navigation` and `Footer Navigation` menu locations. Create and assign menus in WordPress Appearance > Menus. Empty menus are valid and simply render no menu links.

## ACF field group visibility

The `HeadlessWP — Page Sections` fields are registered programmatically with `acf_add_local_field_group()`. Their values are editable in the WordPress Page/Post/Project editor. A local field group does not appear as a database-managed entry in ACF > Field Groups. The field definitions are maintained in the Headless Core PHP plugin.
