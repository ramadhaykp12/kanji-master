# Product Requirements Document (PRD)

## Kanji Master --- JLPT N5--N1 Learning Platform

**Document status:** Proposed MVP\
**Product type:** Responsive web application\
**Frontend framework:** Next.js (App Router)\
**Primary data source:** [KanjiAPI.dev](https://kanjiapi.dev/)\
**Version:** 1.0

------------------------------------------------------------------------

## 1. Product Overview

### 1.1 Background

Learning Japanese kanji is one of the major challenges for
Japanese-language learners. Learners need to memorize thousands of
characters, understand their meanings and readings, and recognize how
they are used in vocabulary.

Kanji Master is a web-based learning platform designed to help users
study kanji across JLPT levels N5 through N1. The platform combines
flashcards, a browsable kanji library, and personal learning-progress
tracking.

Users should be able to study kanji, review what they have learned, and
mark individual characters as mastered when they believe they understand
them.

### 1.2 Product Vision

Provide a simple, intuitive, and progress-oriented platform that helps
Japanese learners systematically study kanji from JLPT N5 to N1.

The product is built around four principles:

-   **Learn:** Study new kanji and their meanings and readings.
-   **Practice:** Test recall using flashcards.
-   **Track:** Record which kanji the user considers mastered.
-   **Review:** Revisit kanji that have not yet been mastered.

### 1.3 Product Goals

1.  Provide a structured kanji collection separated by JLPT level.
2.  Make it easy to study kanji through interactive flashcards.
3.  Allow users to mark individual kanji as mastered or not mastered.
4.  Keep the Kanji Library, flashcards, and dashboard synchronized with
    the same learning-progress data.
5.  Preserve each user's learning progress between sessions and logins.

### 1.4 Target Users

-   Beginners preparing for JLPT N5.
-   Intermediate learners studying N4 and N3.
-   Advanced learners studying N2 and N1.
-   Independent Japanese-language learners who want to organize and
    track kanji study.

### 1.5 Key Product Principle

The Kanji Library and flashcards must not maintain separate mastery
states. Both features must use the same user-kanji progress record so
that a status change in one area is reflected throughout the
application.

------------------------------------------------------------------------

## 2. Technology Stack

  -----------------------------------------------------------------------
  Component               Recommended Technology  Responsibility
  ----------------------- ----------------------- -----------------------
  Frontend and            Next.js App Router      Pages, layouts, and
  application framework                           application routing

  Programming language    TypeScript              Type safety

  Styling                 Tailwind CSS            Responsive styling

  UI components           shadcn/ui               Reusable interface
                                                  components

  Client state            Zustand                 Temporary study-session
                                                  state

  Data fetching and       TanStack Query          Client-side
  caching                                         server-state management

  Database                PostgreSQL              Kanji records and user
                                                  progress

  ORM                     Prisma                  Database schema and
                                                  queries

  Authentication          Auth.js                 User authentication

  Kanji data source       KanjiAPI.dev            Kanji metadata

  Deployment              Vercel                  Application hosting

  Database hosting        Supabase or Neon        Managed PostgreSQL
  -----------------------------------------------------------------------

**Architecture recommendation:** Use Next.js as the full-stack
application framework. Next.js Route Handlers provide internal API
endpoints, while PostgreSQL stores kanji metadata and user progress.
KanjiAPI.dev is the external source of kanji data.

------------------------------------------------------------------------

## 3. Functional Requirements

The application consists of five primary modules:

1.  Dashboard
2.  Flashcards
3.  Kanji Library
4.  Learning Progress
5.  Settings

### 3.1 Dashboard

**Purpose:** Give users an overview of their learning activity and kanji
mastery.

The dashboard should display:

-   Total number of kanji available in the application.
-   Number of kanji marked as mastered.
-   Number of kanji not yet mastered.
-   Overall mastery percentage.
-   Progress for each JLPT level (N5, N4, N3, N2, N1).
-   Recent learning activity.
-   A **Continue Learning** action.
-   A **Start Flashcards** action.

**Dashboard behavior:**

-   Statistics must be calculated from the user's kanji-progress
    records.
-   Each JLPT level must have its own mastery count and percentage.
-   Dashboard data must update after a user's progress changes.
-   Empty states should guide new users to start their first study
    session.

### 3.2 Flashcards

**Purpose:** Help users actively recall kanji meanings and readings.

#### Functional requirements

  -----------------------------------------------------------------------
  ID                      Feature                 Description
  ----------------------- ----------------------- -----------------------
  FC-01                   Select JLPT Level       Allow the user to
                                                  select N5, N4, N3, N2,
                                                  or N1.

  FC-02                   Random Mode             Present eligible kanji
                                                  in a randomized order.

  FC-03                   Sequential Mode         Present kanji in a
                                                  consistent order.

  FC-04                   Card Flip               Reveal the answer side
                                                  of a flashcard.

  FC-05                   Mark as Known           Allow the user to mark
                                                  a kanji as mastered.

  FC-06                   Mark as Unknown         Allow the user to mark
                                                  a kanji as not mastered
                                                  or still learning.

  FC-07                   Next Card               Move to the next card.

  FC-08                   Previous Card           Return to the previous
                                                  card.

  FC-09                   Progress Counter        Show the user's
                                                  position in the current
                                                  study session.

  FC-10                   Review Mode             Present kanji that are
                                                  not yet mastered.
  -----------------------------------------------------------------------

#### Flashcard content

**Front of card:** - Kanji character. - Optional prompt asking the user
to recall its meaning and readings.

**Back of card:** - Kanji character. - Meanings. - Onyomi readings. -
Kunyomi readings. - Stroke count. - JLPT level. - Example vocabulary, if
available from an additional data source.

#### Study flow

1.  The user opens Flashcards.
2.  The user selects a JLPT level.
3.  The user chooses random, sequential, or review mode.
4.  The application presents one kanji card.
5.  The user attempts to recall the meaning and readings.
6.  The user flips the card to reveal the answer.
7.  The user selects **I Know This** or **Don't Know**.
8.  The application updates the user's kanji-progress record.
9.  The application presents the next card.
10. At the end of the session, the application displays a session
    summary.

**Important:** Selecting **I Know This** is a self-assessment by the
user. It does not prove permanent mastery. The user must be able to
change a kanji's status later.

### 3.3 Kanji Library

**Purpose:** Display the available kanji, separated by JLPT level. This
is one of the application's core features.

#### Functional requirements

  -----------------------------------------------------------------------
  ID                      Feature                 Description
  ----------------------- ----------------------- -----------------------
  KL-01                   Level Tabs              Separate kanji into N5,
                                                  N4, N3, N2, and N1.

  KL-02                   Kanji Grid              Display kanji
                                                  characters in a
                                                  responsive grid.

  KL-03                   Mastered Indicator      Visually identify kanji
                                                  marked as mastered.

  KL-04                   Search                  Search for a kanji
                                                  character.

  KL-05                   Status Filter           Filter by All,
                                                  Mastered, or Not
                                                  Mastered.

  KL-06                   Kanji Details           Open a detail view when
                                                  a character is
                                                  selected.

  KL-07                   Level Progress          Display the mastery
                                                  progress for the
                                                  selected level.
  -----------------------------------------------------------------------

#### Kanji Library behavior

-   The user can switch between all five JLPT levels.
-   Each level displays only kanji assigned to that level in the
    imported API data.
-   Mastered kanji must have a clear visual indicator, such as a check
    icon and a green border.
-   Kanji that are not mastered must remain visually distinguishable
    from mastered kanji.
-   Search and status filters must work within the selected level.
-   The grid must update immediately after a progress status changes.
-   The interface must support large kanji collections through
    pagination, virtualization, or another suitable rendering strategy.

#### Kanji detail view

Selecting a character opens a modal, drawer, or detail page containing:

-   Kanji character.
-   Meanings.
-   Onyomi readings.
-   Kunyomi readings.
-   Stroke count.
-   JLPT level.
-   **Mark as Mastered** action.
-   **Mark as Not Mastered** action.
-   **Practice This Kanji** action.

The detail view must reflect the current progress status and allow the
user to change it.

### 3.4 Learning Progress

**Purpose:** Provide a more detailed view of the user's learning history
and mastery.

The page should include:

-   Total mastered kanji.
-   Total kanji not yet mastered.
-   Overall mastery percentage.
-   Mastery progress by JLPT level.
-   Recently mastered kanji.
-   Kanji that need further review.

Example presentation:

  JLPT Level     Mastered   Total   Progress
  ------------ ---------- ------- ----------
  N5                   80      80       100%
  N4                   60     170      35.3%
  N3                   30     370       8.1%
  N2                   10     370       2.7%
  N1                    0   1,000         0%

*All numbers in this table are illustrative only. Actual totals must be
calculated from the kanji records imported from KanjiAPI.dev.*

### 3.5 Settings

The MVP settings page should include:

-   User profile.
-   Interface language preference.
-   Flashcard preferences.
-   Default flashcard ordering.
-   Reset learning progress.
-   Logout.

Resetting progress must require explicit confirmation.

------------------------------------------------------------------------

## 4. KanjiAPI.dev Integration

### 4.1 Data Source

The primary kanji data source is [KanjiAPI.dev](https://kanjiapi.dev/).

The API provides kanji information such as:

-   Kanji character.
-   Meanings.
-   Onyomi readings.
-   Kunyomi readings.
-   Stroke count.
-   JLPT level.
-   Japanese school grade.

Refer to the [KanjiAPI.dev website](https://kanjiapi.dev/) and its
[GitHub documentation](https://github.com/kanjiapi/kanjiapi.dev) for
current endpoint details, response schemas, and usage guidance.

### 4.2 Required Endpoints

  Requirement                Endpoint
  -------------------------- -------------------------
  N5 kanji list              `/v1/kanji/jlpt-5`
  N4 kanji list              `/v1/kanji/jlpt-4`
  N3 kanji list              `/v1/kanji/jlpt-3`
  N2 kanji list              `/v1/kanji/jlpt-2`
  N1 kanji list              `/v1/kanji/jlpt-1`
  Kanji details              `/v1/kanji/{character}`
  Kanji-related vocabulary   `/v1/words/{character}`

Base URL: `https://kanjiapi.dev`

### 4.3 Example API Requests

**Retrieve the N5 kanji list:**

``` http
GET https://kanjiapi.dev/v1/kanji/jlpt-5
```

Example response:

``` json
[
  "一",
  "七",
  "万",
  "三",
  "上",
  "下",
  "中"
]
```

**Retrieve details for a kanji:**

``` http
GET https://kanjiapi.dev/v1/kanji/日
```

Illustrative response structure:

``` json
{
  "kanji": "日",
  "meanings": ["day", "sun", "Japan"],
  "on_readings": ["ニチ", "ジツ"],
  "kun_readings": ["ひ", "-び", "-か"],
  "stroke_count": 4,
  "grade": 1,
  "jlpt": 5,
  "unicode": "65E5"
}
```

The actual response must be validated against the current API
documentation. Do not assume that optional fields are always present.

### 4.4 Data Mapping

Transform the external API response into a consistent internal
application model.

  API Field        Internal Field   Description
  ---------------- ---------------- -----------------------
  `kanji`          `character`      Kanji character
  `meanings`       `meanings`       Character meanings
  `on_readings`    `onyomi`         Onyomi readings
  `kun_readings`   `kunyomi`        Kunyomi readings
  `stroke_count`   `strokeCount`    Number of strokes
  `jlpt`           `jlptLevel`      JLPT level
  `grade`          `schoolGrade`    Japanese school grade

The application should normalize missing or nullable values rather than
assuming every field exists.

### 4.5 JLPT Classification Considerations

KanjiAPI.dev uses numeric JLPT levels from 1 to 5:

-   `5` represents N5.
-   `4` represents N4.
-   `3` represents N3.
-   `2` represents N2.
-   `1` represents N1.

The application should map these values to user-facing labels correctly.

The JLPT does not publish a definitive official kanji-by-kanji syllabus
for each level. Therefore, the application must describe its collections
as kanji classified by the API's JLPT metadata, not as an officially
guaranteed or exhaustive JLPT syllabus.

### 4.6 Data Import and Caching Strategy

The application should not request every kanji detail from the external
API whenever a user opens the Kanji Library.

Recommended process:

1.  An authorized import or synchronization process retrieves the kanji
    lists for N5 through N1.
2.  The application stores the character and corresponding JLPT level in
    PostgreSQL.
3.  The import process retrieves character details from KanjiAPI.dev.
4.  Retrieved metadata is validated and stored in the local database.
5.  The Kanji Library reads from PostgreSQL.
6.  Flashcards read kanji metadata and combine it with the current
    user's progress.
7.  A scheduled or manually triggered synchronization process refreshes
    cached metadata when needed.

The import process should: - Handle API errors and retries. - Avoid
duplicate kanji records. - Respect the API's usage guidance and rate
limits. - Log failed character lookups. - Avoid deleting user progress
if an API record is updated or unavailable. - Record when metadata was
last synchronized.

If a character appears in more than one imported level list, the
application must define and document a consistent deduplication policy
rather than creating duplicate character records.

------------------------------------------------------------------------

## 5. Database Design

Use PostgreSQL as the primary database.

The MVP requires at least four core tables.

### 5.1 `users`

Stores user account information.

  -----------------------------------------------------------------------
  Field                   Type                    Description
  ----------------------- ----------------------- -----------------------
  `id`                    UUID                    Primary key

  `name`                  VARCHAR                 User's display name

  `email`                 VARCHAR                 User email

  `password`              VARCHAR / nullable      Only if using
                                                  credential
                                                  authentication; store a
                                                  secure password hash,
                                                  never plaintext

  `created_at`            TIMESTAMP               Account creation time
  -----------------------------------------------------------------------

If Auth.js uses an external identity provider, adapt the user and
account schema to the selected authentication strategy.

### 5.2 `kanjis`

Stores normalized kanji metadata.

  -----------------------------------------------------------------------
  Field                   Type                    Description
  ----------------------- ----------------------- -----------------------
  `id`                    UUID                    Primary key

  `character`             VARCHAR                 Kanji character

  `jlpt_level`            INTEGER                 JLPT level from 1 to 5

  `meanings`              JSONB                   Array of meanings

  `onyomi`                JSONB                   Array of Onyomi
                                                  readings

  `kunyomi`               JSONB                   Array of Kunyomi
                                                  readings

  `stroke_count`          INTEGER                 Number of strokes

  `school_grade`          INTEGER / nullable      Japanese school grade

  `source_updated_at`     TIMESTAMP / nullable    Source synchronization
                                                  timestamp

  `created_at`            TIMESTAMP               Record creation time
  -----------------------------------------------------------------------

Add a unique constraint to `character` if the product uses one canonical
record per character. If the data model later needs multiple
classifications per character, use a separate kanji-level mapping table.

### 5.3 `user_kanji_progress`

Stores each user's mastery status for each kanji. This is the central
table connecting the Kanji Library and flashcards.

  -----------------------------------------------------------------------
  Field                   Type                    Description
  ----------------------- ----------------------- -----------------------
  `id`                    UUID                    Primary key

  `user_id`               UUID                    Foreign key to `users`

  `kanji_id`              UUID                    Foreign key to `kanjis`

  `status`                VARCHAR                 `new`, `learning`, or
                                                  `mastered`

  `mastered_at`           TIMESTAMP / nullable    Time the kanji was
                                                  marked mastered

  `updated_at`            TIMESTAMP               Last status update
  -----------------------------------------------------------------------

Add a unique constraint on the combination of `user_id` and `kanji_id`.

#### Progress status definitions

  Status       Meaning
  ------------ ---------------------------------------------------------
  `new`        The user has not studied this kanji yet.
  `learning`   The user has studied it but has not marked it mastered.
  `mastered`   The user considers the kanji mastered.

Recommended state transitions:

-   `new` → `learning`
-   `new` → `mastered`
-   `learning` → `mastered`
-   `mastered` → `learning`

The user must be able to reverse a mastery decision. When a kanji is
changed from `mastered` to another status, clear `mastered_at`.

A missing progress row may be treated as `new` to avoid creating
progress records for every kanji before a user studies them.

### 5.4 `study_sessions`

Stores flashcard session summaries.

  Field             Type                   Description
  ----------------- ---------------------- --------------------------------
  `id`              UUID                   Primary key
  `user_id`         UUID                   Foreign key to `users`
  `jlpt_level`      INTEGER                Selected JLPT level
  `mode`            VARCHAR                Random, sequential, or review
  `total_cards`     INTEGER                Number of cards in the session
  `known_count`     INTEGER                Number marked as known
  `unknown_count`   INTEGER                Number marked as unknown
  `started_at`      TIMESTAMP              Session start time
  `completed_at`    TIMESTAMP / nullable   Session completion time

For more detailed per-card history or future SRS functionality,
introduce a separate `study_session_items` table in a later iteration.

### 5.5 Entity Relationship Diagram

``` mermaid
erDiagram
    USERS ||--o{ USER_KANJI_PROGRESS : tracks
    KANJIS ||--o{ USER_KANJI_PROGRESS : has
    USERS ||--o{ STUDY_SESSIONS : creates

    USERS {
        uuid id PK
        string name
        string email
    }

    KANJIS {
        uuid id PK
        string character
        int jlpt_level
        json meanings
        json onyomi
        json kunyomi
    }

    USER_KANJI_PROGRESS {
        uuid id PK
        uuid user_id FK
        uuid kanji_id FK
        string status
        timestamp mastered_at
    }

    STUDY_SESSIONS {
        uuid id PK
        uuid user_id FK
        int jlpt_level
        int total_cards
    }
```

------------------------------------------------------------------------

## 6. Application Architecture

Use a Next.js full-stack architecture.

``` mermaid
flowchart TD
    A[User Browser] --> B[Next.js Frontend]
    B --> C[Next.js Route Handlers]
    C --> D[Authentication and Authorization]
    C --> E[Business Logic]
    E --> F[(PostgreSQL)]
    E --> G[KanjiAPI.dev]
    G --> E
    F --> E
    E --> C
    C --> B
```

### 6.1 Layer Responsibilities

  -----------------------------------------------------------------------
  Layer                               Responsibility
  ----------------------------------- -----------------------------------
  Frontend                            Dashboard, flashcards, Kanji
                                      Library, progress, and settings UI

  Route Handlers                      Internal application API endpoints

  Authentication                      Login, registration, and session
                                      management

  Authorization                       Ensure users can access only their
                                      own progress

  Business Logic                      Kanji retrieval, progress updates,
                                      and session handling

  PostgreSQL                          Persistent kanji metadata and user
                                      data

  KanjiAPI.dev                        External kanji metadata source
  -----------------------------------------------------------------------

### 6.2 Internal API Endpoints

Suggested Next.js Route Handler endpoints:

  -----------------------------------------------------------------------------------
  Method                  Endpoint                            Purpose
  ----------------------- ----------------------------------- -----------------------
  GET                     `/api/kanji?level=5`                Retrieve kanji for N5

  GET                     `/api/kanji/[character]`            Retrieve kanji details

  GET                     `/api/kanji/progress`               Retrieve the current
                                                              user's progress

  GET                     `/api/kanji/progress?level=5`       Retrieve progress for a
                                                              selected level

  PATCH                   `/api/kanji/[character]/progress`   Update a kanji's
                                                              progress status

  GET                     `/api/flashcards?level=5`           Retrieve cards for a
                                                              study session

  POST                    `/api/study-sessions`               Create a study session

  PATCH                   `/api/study-sessions/[id]`          Update or complete a
                                                              study session

  GET                     `/api/dashboard`                    Retrieve dashboard
                                                              statistics
  -----------------------------------------------------------------------------------

All user-specific endpoints must require authentication and enforce
ownership checks.

### 6.3 Example Progress Update

When the user selects **I Know This**, the frontend sends:

``` http
PATCH /api/kanji/日/progress
Content-Type: application/json
```

Request body:

``` json
{
  "status": "mastered"
}
```

The backend should:

1.  Authenticate the user.
2.  Validate the requested status.
3.  Verify that the kanji exists.
4.  Create or update the user's progress record.
5.  Set `mastered_at` when the status is `mastered`.
6.  Clear `mastered_at` when the status is no longer `mastered`.
7.  Return the updated progress data.

Example response:

``` json
{
  "success": true,
  "character": "日",
  "status": "mastered"
}
```

------------------------------------------------------------------------

## 7. Frontend Page Structure

### 7.1 Sitemap

``` text
Kanji Master
│
├── Dashboard (/)
│
├── Flashcards (/flashcards)
│   ├── Select JLPT Level
│   ├── Study Session
│   └── Session Result
│
├── Kanji Library (/kanji)
│   ├── N5 (/kanji/n5)
│   ├── N4 (/kanji/n4)
│   ├── N3 (/kanji/n3)
│   ├── N2 (/kanji/n2)
│   └── N1 (/kanji/n1)
│
├── Progress (/progress)
│
├── Settings (/settings)
│
└── Authentication
    ├── Login (/login)
    └── Register (/register)
```

### 7.2 Navigation and Layout

Use a consistent application shell with: - Sidebar navigation on
desktop. - Responsive navigation on mobile. - Main content area. - Clear
page titles and contextual actions. - Consistent loading, error, and
empty states.

### 7.3 Visual Design Direction

Recommended visual direction:

-   Minimal and uncluttered dashboard.
-   White and light-gray base colors.
-   Green accent for mastered status.
-   Yellow or amber accent for learning status.
-   Neutral styling for new or unstudied kanji.
-   Modern Latin typography such as Inter.
-   Japanese font support such as Noto Sans JP.
-   Responsive layouts for desktop, tablet, and mobile.

The kanji character must remain visually prominent in both the grid and
flashcard views.

------------------------------------------------------------------------

## 8. User Stories

  -----------------------------------------------------------------------
  ID                      User Story              Priority
  ----------------------- ----------------------- -----------------------
  US-01                   As a user, I want to    Must
                          see my learning         
                          progress on the         
                          dashboard.              

  US-02                   As a user, I want to    Must
                          browse kanji separately 
                          by JLPT level.          

  US-03                   As a user, I want to    Must
                          see the meaning and     
                          readings of each kanji. 

  US-04                   As a user, I want to    Must
                          study kanji using       
                          flashcards.             

  US-05                   As a user, I want to    Must
                          mark a kanji as         
                          mastered.               

  US-06                   As a user, I want       Must
                          mastered kanji to be    
                          visibly marked in the   
                          Kanji Library.          

  US-07                   As a user, I want to    Must
                          review kanji that I     
                          have not mastered.      

  US-08                   As a user, I want to    Should
                          search for a specific   
                          kanji.                  

  US-09                   As a user, I want to    Must
                          see mastery statistics  
                          for each JLPT level.    

  US-10                   As a user, I want my    Must
                          progress to be saved to 
                          my account.             

  US-11                   As a user, I want to    Could
                          see example vocabulary  
                          for a kanji.            

  US-12                   As a user, I want       Could
                          reminders to study      
                          regularly.              
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 9. Non-Functional Requirements

  -----------------------------------------------------------------------
  ID                      Requirement             Target
  ----------------------- ----------------------- -----------------------
  NFR-01                  Performance             Main pages should feel
                                                  responsive and avoid
                                                  unnecessary data
                                                  loading.

  NFR-02                  Responsiveness          Support desktop,
                                                  tablet, and mobile
                                                  screens.

  NFR-03                  Data persistence        User progress must
                                                  remain available after
                                                  logout and login.

  NFR-04                  Security                Enforce authentication,
                                                  authorization, and
                                                  secure password
                                                  handling.

  NFR-05                  API reliability         Handle KanjiAPI.dev
                                                  errors, timeouts, and
                                                  unavailable responses
                                                  gracefully.

  NFR-06                  Scalability             Support growth in kanji
                                                  records and concurrent
                                                  users.

  NFR-07                  Accessibility           Support keyboard
                                                  navigation and readable
                                                  color contrast.

  NFR-08                  Maintainability         Keep UI components,
                                                  data access, and
                                                  business logic
                                                  separated.
  -----------------------------------------------------------------------

Additional implementation recommendations:

-   Use optimistic UI updates for progress changes, with rollback if the
    server request fails.
-   Cache external kanji metadata in the database.
-   Use database transactions where multiple related records must be
    updated together.
-   Validate all API inputs and external API responses.
-   Do not store passwords in plaintext.
-   Avoid exposing server credentials or privileged database access to
    the browser.
-   Provide clear feedback when a progress update fails.

------------------------------------------------------------------------

## 10. MVP Scope

The first release should focus on the core learning workflow rather than
advanced learning features.

### 10.1 MVP Features

  Feature                              MVP
  ------------------------------------ -----
  Dashboard with learning statistics   Yes
  Kanji Library for N5--N1             Yes
  Separate JLPT level views            Yes
  Mastered indicator in kanji grid     Yes
  Kanji detail modal or drawer         Yes
  Flashcards with card flip            Yes
  Random and sequential modes          Yes
  Mark as Mastered / Not Mastered      Yes
  Review unmastered kanji              Yes
  Persistent user progress             Yes
  Authentication and user accounts     Yes
  Responsive interface                 Yes

### 10.2 Out of Scope for MVP

The following features should be considered for later releases:

-   Spaced Repetition System (SRS).
-   Handwriting recognition.
-   Stroke-order animation.
-   Audio pronunciation.
-   Gamification and leaderboards.
-   Daily learning reminders.
-   AI-generated example sentences.
-   Detailed per-card learning analytics.

------------------------------------------------------------------------

## 11. Acceptance Criteria

The MVP is considered functionally complete when the following
conditions are met:

  -----------------------------------------------------------------------
  ID                                  Acceptance Criteria
  ----------------------------------- -----------------------------------
  AC-01                               Users can access five separate JLPT
                                      levels: N5, N4, N3, N2, and N1.

  AC-02                               Each level displays kanji based on
                                      the corresponding KanjiAPI.dev
                                      data.

  AC-03                               Users can open the detail view for
                                      an individual kanji.

  AC-04                               Flashcards can display a question
                                      side and reveal an answer side.

  AC-05                               Users can mark a kanji as mastered.

  AC-06                               Mastered kanji display a clear
                                      indicator in the Kanji Library.

  AC-07                               Users can change a mastered kanji
                                      back to a non-mastered status.

  AC-08                               Dashboard statistics update after
                                      progress changes.

  AC-09                               Progress is stored per
                                      authenticated user.

  AC-10                               Users can filter or enter a review
                                      session for kanji they have not
                                      mastered.

  AC-11                               A user's progress cannot be
                                      accessed or modified by another
                                      user.

  AC-12                               The core learning workflow works on
                                      desktop and mobile layouts.
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 12. Recommended Project Structure

Suggested Next.js App Router structure:

``` text
kanji-master/
│
├── public/
│   ├── fonts/
│   └── images/
│
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── register/
│   │   │
│   │   ├── (dashboard)/
│   │   │   ├── page.tsx
│   │   │   ├── flashcards/
│   │   │   ├── kanji/
│   │   │   │   └── [level]/
│   │   │   ├── progress/
│   │   │   └── settings/
│   │   │
│   │   └── api/
│   │       ├── kanji/
│   │       ├── flashcards/
│   │       ├── dashboard/
│   │       └── study-sessions/
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── dashboard/
│   │   ├── kanji/
│   │   ├── flashcards/
│   │   └── progress/
│   │
│   ├── lib/
│   │   ├── kanji-api.ts
│   │   ├── prisma.ts
│   │   ├── auth.ts
│   │   └── utils.ts
│   │
│   ├── hooks/
│   │   ├── use-kanji.ts
│   │   └── use-progress.ts
│   │
│   ├── stores/
│   │   └── study-store.ts
│   │
│   ├── types/
│   │   └── kanji.ts
│   │
│   └── services/
│       ├── kanji-service.ts
│       └── progress-service.ts
│
├── prisma/
│   └── schema.prisma
│
├── .env
├── package.json
└── README.md
```

This structure is a starting point. Route Handler files, authentication
configuration, and service modules should be expanded as implementation
details become clear.

------------------------------------------------------------------------

## 13. Development Roadmap

Estimated implementation plan for one developer:

  Phase   Activities                                                      Estimate
  ------- -------------------------------------------------- ---------------------
  1       Project setup, Next.js, Tailwind, UI foundation                   2 days
  2       KanjiAPI integration and database                                 3 days
  3       Kanji Library and detail modal                                    3 days
  4       Flashcards and learning interactions                              4 days
  5       Authentication, progress, and dashboard                           4 days
  6       Testing, responsive improvements, and deployment                  3 days
          **Total**                                            **19 working days**

The estimate assumes a focused MVP and does not include major scope
changes, extensive visual redesign, or unforeseen external API issues.

------------------------------------------------------------------------

## 14. Future Enhancements

### 14.1 Spaced Repetition System (SRS)

A future SRS feature could significantly improve long-term retention.

The current **I Know This** interaction records the user's
self-assessment, but a user may forget a kanji after several days. SRS
can schedule reviews based on how difficult a card was.

Illustrative review intervals:

  User Rating   Suggested Next Review
  ------------- -----------------------
  Again         10 minutes
  Hard          1 day
  Good          3 days
  Easy          7 days

These intervals are examples, not a finalized scheduling algorithm.

For a future SRS implementation: - Store review history for each
kanji. - Track the next review date. - Prioritize overdue cards. -
Adjust intervals based on user performance. - Keep mastery status
separate from review scheduling.

A kanji should only be considered reliably mastered after the user has
recalled it successfully across multiple review sessions, if the product
later adopts this stricter definition.

### 14.2 Other Potential Enhancements

-   Kanji handwriting practice.
-   Stroke-order visualization.
-   Pronunciation audio.
-   Vocabulary and example sentences.
-   Daily study goals.
-   Learning streaks.
-   Import and export of learning progress.
-   Offline study support.

------------------------------------------------------------------------

## 15. Key Product Decisions

The following decisions should guide implementation:

1.  **Next.js is the application framework.** Use App Router and Route
    Handlers for the full-stack application.
2.  **KanjiAPI.dev is the primary kanji metadata source.** Cache its
    data locally rather than depending on live API requests for every
    page view.
3.  **PostgreSQL stores application data.** User progress must be
    persistent and associated with authenticated accounts.
4.  **Kanji Library is the central kanji browsing experience.** Users
    must be able to view all imported kanji grouped by level.
5.  **Flashcards are the primary study interaction.** They must update
    the same progress records used by the Kanji Library.
6.  **User progress is the shared source of truth.** Dashboard
    statistics, library indicators, and review filters must all derive
    from the same progress data.
7.  **Mastery is user-controlled in the MVP.** Users can mark a kanji as
    mastered and reverse that decision at any time.
8.  **JLPT classifications must be presented transparently.** The
    application uses the API's classification metadata and must not
    claim that it is an official exhaustive JLPT syllabus.

## 16. Conclusion

Kanji Master should begin as a focused kanji-learning platform with
three tightly integrated core capabilities:

-   **Kanji Library:** Browse kanji from N5 through N1, organized by
    level.
-   **Flashcards:** Learn and test recall through interactive cards.
-   **Learning Progress:** Track mastered and unmastered kanji across
    the application.

The recommended implementation foundation is Next.js, TypeScript,
Tailwind CSS, PostgreSQL, Prisma, and KanjiAPI.dev.

The most important architectural decision is to use one shared
`user_kanji_progress` data model. When a user marks a kanji as mastered
in Flashcards, the Kanji Library indicator and dashboard statistics
should update accordingly.

For implementation order, build the application foundation and database
first, then integrate KanjiAPI.dev, implement the Kanji Library, and
build flashcards on top of the established kanji and progress model.
