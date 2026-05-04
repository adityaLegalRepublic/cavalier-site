# Old Blog Archive

Existing Wix blog posts should live here internally while keeping their public URLs as:

`/post/[existing-blog-slug]`

This folder is only for project organization. Do not publish these posts under `/old-blog`.

`posts.json` is generated from the Wix post export CSV. Re-run the import if a fresh export is needed:

`npm run import:old-blog -- /path/to/Posts.csv`
