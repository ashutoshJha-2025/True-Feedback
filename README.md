# True Feedback

True Feedback is a full-stack anonymous feedback application. Users can register, receive a unique share link, control whether they accept messages, and manage the messages from a personal dashboard.

Senders do not need an account and can submit a message by pasting the recipient's share link and a message of up to 1,000 characters.

## Features

- Account registration and login
- HTTP-only refresh-token authentication
- Unique public profile/share link for every user
- Anonymous message submission
- Ability to enable or disable incoming messages
- Dashboard with message history and timestamps
- Copy-to-clipboard share link
- Delete individual messages or the complete account
- Suggested prompts for senders
- Responsive React interface
- Request validation and MongoDB-backed persistence

## API Overview

### Authentication

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Register a user |
| `POST` | `/api/auth/login` | Log in and set the refresh-token cookie |
| `POST` | `/api/auth/logout` | Log out and clear the refresh-token cookie |
| `GET` | `/api/auth/me` | Get the authenticated user's profile and messages |
| `DELETE` | `/api/auth/delete-account` | Delete the account and its messages |

### Feedback

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/feedback/send-message` | Submit an anonymous message |
| `PATCH` | `/api/feedback/accept-messages` | Enable or disable incoming messages |
| `DELETE` | `/api/feedback/delete/:id` | Soft-delete a message |

The authenticated endpoints require the `TF-refreshToken` HTTP-only cookie. The token is generated with `REFRESH_TOKEN_SECRET`, stored in MongoDB as a SHA-256 hash, and verified on protected requests.

## Share Link Format

A generated share link contains a unique user token:

```text
<COMMON_URL>/u1/<shareToken>
```
The anonymous sender can submit this link on the public profile page. The backend extracts the token and associates the message with the matching recipient.

## Glimpse of My Project

| Public Page | User Dashboard |
|---|---|
| ![Public feedback page](Frontend/public/PublicPage.png) | ![User dashboard](Frontend/public/Dashboard.png) |

## Database Schema Design

![True Feedback database schema design](Backend/public/SchemaDesign.png)