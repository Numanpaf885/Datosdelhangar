# Privacy Policy — Datos del Hangar

Last updated: 9 December 2026

"Datos del Hangar" (the "Tool") is a personal automation tool run by Numan Elahi Akhtar, the owner of the YouTube channel Datos del Hangar (https://www.youtube.com/@datosdelhangar). It prepares short educational videos about aircraft maintenance and, only after the owner approves each one, uploads it to that channel. The Tool has no other users, no public website and no sign-up.

## YouTube API Services

The Tool uses **YouTube API Services** to upload videos. By using YouTube features through the Tool you are also covered by the **Google Privacy Policy**: http://www.google.com/policies/privacy

## What information the Tool accesses

- **OAuth authorization.** The channel owner signs in once with their own Google Account and grants a single scope, `https://www.googleapis.com/auth/youtube.upload`. The Tool can only upload videos to that channel. It cannot read the channel's data, comments, analytics or any other account's data.
- **YouTube API calls.** The Tool calls one endpoint, `videos.insert`, to upload a video with its title, description, tags and privacy setting.
- **API data returned.** YouTube returns the ID of the uploaded video. The Tool saves that ID and link in the video's record in this repository so it does not upload the same video twice.

The Tool does not use cookies, tracking, analytics, advertising or third-party ad serving, and it does not collect information about viewers.

## How the information is stored and used

- The OAuth client ID, client secret and refresh token are stored only as encrypted GitHub Actions secrets in the owner's repository, and are used only to upload the owner's approved videos.
- The ID of each uploaded video is deleted from the Tool's records 30 days after upload (the code that does this runs on every publishing job).
- No information is sold, shared with or disclosed to anyone. The video itself is published on YouTube under YouTube's own terms.
- To ask the owner for approval, the Tool sends a private WhatsApp message (WhatsApp Cloud API, Meta) to the owner's own phone with the video preview and its title. No YouTube API data is included in that message.
- The same approved video is also published to the owner's own Instagram account through Meta's Instagram API. No YouTube API data is sent to Meta.

## Revoking access and deleting data

- Access can be revoked at any time on the Google security settings page: https://security.google.com/settings/security/permissions (select "Datos del Hangar" → Remove access). The owner can also delete the refresh token from the repository's GitHub secrets.
- When access is revoked, the Tool can no longer upload anything, and any stored video IDs are deleted within 7 days.
- Deleting data from the Tool does not delete videos from YouTube. Videos are removed in YouTube Studio.
- Anyone can ask for their data to be deleted using the contact below; requests are handled within 7 days.

## Contact

Questions, complaints or deletion requests: open an issue at https://github.com/Numanpaf885/Datosdelhangar/issues

## Changes

Changes to this policy are published in this file, with the date above.
