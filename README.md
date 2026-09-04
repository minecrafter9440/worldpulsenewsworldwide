# WorldPulse Global Feed

WORLD PULSE — PRODUCTION GLOBAL NEWS PLATFORM



IMPORTANT: BUILD THE ACTUAL APPLICATION



You are working on an existing project called WorldPulse.



Do NOT create a static mockup, prototype, fake dashboard, or UI-only demo.



Build and modify the actual working full-stack application.



First inspect the existing codebase and understand the current architecture.



Then fix existing problems before adding new features.



The final product must be a professional, production-quality, mobile-first global news and sports application that can be deployed as a web app/PWA and subsequently packaged as a real Android application.



---



1. PRODUCT



App name: WorldPulse



Purpose:



«Everything happening around the world, intelligently organized in one beautiful app.»



WorldPulse should combine the best ideas from modern news applications, sports applications, and personalized information platforms while maintaining its own visual identity.



The application should provide:



- Real global news

- Breaking/latest stories

- Personalized news

- Categories

- Countries

- Topics

- Search

- Sports

- Cricket

- Football

- Bookmarks

- Reading history

- Notifications architecture

- Dark/light themes

- Offline-friendly caching

- Real article imagery

- Source attribution

- Responsive mobile UI

- Android/PWA readiness



---



2. CRITICAL EXISTING BUG — FIX THE ARTICLE IMAGE SYSTEM FIRST



The current application has a major problem:



Many articles are displaying the same image or generic cover image.



Do NOT solve this by simply changing the placeholder image.



Find and fix the underlying data-flow problem.



Trace the complete pipeline:



News provider/RSS

→ backend

→ normalization

→ database/cache

→ API response

→ frontend state

→ article component

→ image component



Every article must use its own image when a legitimate image is supplied by the provider.



Example:



Article A:

"Major earthquake hits Japan"



→ earthquake article image



Article B:

"Champions League result"



→ football image



Article C:

"New Samsung phone announced"



→ technology image



Never assign the same image globally.



---



3. NORMALIZED ARTICLE MODEL



Create a provider-independent article model.



Use:



id

title

description

content

imageUrl

sourceName

sourceUrl

author

publishedAt

updatedAt

category

subcategory

country

region

language

tags

url

isBreaking

isTrending

relevanceScore

popularityScore



The frontend must use the normalized:



"imageUrl"



field.



Never make frontend components depend directly on provider-specific image fields.



---



4. IMAGE EXTRACTION



Support common provider/RSS fields where available:



- urlToImage

- image

- imageUrl

- image_url

- thumbnail

- thumbnailUrl

- media

- media:content

- media:thumbnail

- enclosure

- OpenGraph image metadata where legally and technically appropriate



For RSS feeds, correctly inspect media/enclosure information.



If the provider does not provide an image, do not invent one.



---



5. IMAGE FALLBACK SYSTEM



If an article genuinely has no usable image, use a category-specific branded fallback, not one universal image.



Examples:



- World → globe/world visual

- Local → location visual

- Politics → government/current-affairs visual

- Business → finance visual

- Technology → technology visual

- Science → science visual

- Sports → sports visual

- Entertainment → entertainment visual

- Gaming → gaming visual

- Environment → environment visual



Fallbacks must clearly be fallback graphics.



Never randomly assign unrelated stock photos.



Never use an AI-generated/random image as if it were the article's real image.



---



6. IMAGE VALIDATION



Before displaying an image:



1. Check that "imageUrl" exists.

2. Validate the URL.

3. Attempt to load it.

4. Detect load failure.

5. Use the correct category fallback if it fails.

6. Preserve the article's layout.



Use:



"object-fit: cover"



where appropriate.



Recommended ratios:



- Hero: 16:9

- Standard cards: 16:9

- Compact cards: 4:3 or 16:9



Images must never stretch or distort.



Use lazy loading.



Use responsive image sizing where possible.



Use browser/PWA caching appropriately.



---



7. IMAGE DEBUGGING



Add development diagnostics for:



- Missing image URL

- Invalid image URL

- Provider without image

- Failed image request

- Fallback usage



Do not expose technical diagnostics to normal users.



Also test at least 20 articles from different categories and verify that article-specific images remain different.



Specifically check for:



- global image variables

- reused component state

- incorrect React keys

- incorrect caching

- normalization bugs

- API mapping bugs

- fallback logic being applied to every article



---



8. REAL NEWS ONLY



Do not create fictional news.



Do not fabricate:



- Headlines

- Dates

- Sources

- Images

- Statistics

- Sports scores

- Match results

- Authors

- Events



Use real news APIs and/or legally usable RSS feeds.



Potential providers may include:



- NewsAPI

- GNews

- Google News RSS

- Bing News where available

- Official publisher RSS feeds

- Reputable sports APIs



Use whichever services are actually supported/configured.



---



9. API SECURITY



Never expose API keys in frontend JavaScript.



Use environment variables.



Protected providers must be accessed through backend/server-side functions where necessary.



Create clearly named configuration variables.



Examples:



NEWS_API_KEY

GNEWS_API_KEY

SPORTS_API_KEY

WEATHER_API_KEY



Only create variables for providers actually implemented.



Never commit secrets.



If credentials are missing, show a clear configuration state and use controlled fallback/demo data only where absolutely necessary.



Never mix fake demo articles with real news without clearly identifying demo mode.



---



10. NEWS PROVIDER ABSTRACTION



Create a provider abstraction.



Conceptually:



NewsProvider

 ├── NewsAPIProvider

 ├── GNewsProvider

 └── RSSProvider



The rest of the application must not depend directly on one provider.



Normalize all providers into the WorldPulse article model.



If one configured provider fails, use cached data or another configured provider where practical.



---



11. MAIN NAVIGATION



Create a polished mobile bottom navigation:



1. Home

2. Discover

3. Sports

4. Search

5. Saved



Use modern icons and subtle transitions.



The selected tab needs a distinctive active state.



Navigation must work correctly on every screen.



---



12. HOME



Home is the primary experience.



Header:



- WorldPulse logo

- Current date/time context where useful

- Location if permission is granted

- Optional weather

- Notifications

- Profile/settings



Do not require location permission.



---



Breaking News



Create a horizontal breaking/latest-news carousel.



Each card:



- Real article image

- Headline

- Source

- Timestamp

- Category

- Breaking/latest indicator



Do not call something "Breaking" merely because it is recent.



If breaking classification cannot be reliably determined, use:



Latest



---



Hero Story



Create a large hero article.



Show:



- Real article image

- Category

- Headline

- Summary

- Source

- Time

- Bookmark



This should be the strongest visual element.



---



Mixed News Layout



Do not make every article card identical.



Use:



- HeroCard

- StandardCard

- CompactCard

- HorizontalCard

- BreakingCard

- SportsCard

- TopicCard



Example structure:



Hero story



↓



Large story + smaller stories



↓



Latest



↓



Trending



↓



Sports



↓



Technology



↓



Business



↓



World



↓



Entertainment



↓



More stories



---



13. CATEGORIES



Implement:



- World

- Local

- Politics

- Business

- Technology

- Science

- Health

- Sports

- Entertainment

- Lifestyle

- Environment

- Gaming



Each category page supports:



- Featured story

- Latest

- Trending

- Popular

- Pagination/infinite scrolling

- Filters



Filters:



- Latest

- Trending

- Most Read

- Most Discussed if comments exist



---



14. DISCOVER



Create an attractive discovery dashboard.



Sections:



- Trending Now

- Popular Topics

- Countries

- Categories

- Popular Sources

- Sports

- Technology



Topic examples:



- AI

- Android

- Apple

- Space

- Cricket

- Football

- Gaming

- Markets

- Formula 1



Users can follow topics.



---



15. COUNTRIES



Support a complete country dataset where practical.



Users can search and select countries.



Examples:



- Sri Lanka

- India

- United States

- United Kingdom

- Japan

- China

- Australia

- Canada

- Germany

- France

- Brazil

- South Africa



Selecting a country should show:



Latest news from [country]



using real articles and real article images.



---



16. WORLD NEWS MAP



If a reliable map library is available, implement an interactive world map.



Users select a country and see its latest news.



If a proper map is impractical, create a polished searchable country selector instead.



Do not make a broken or decorative map with no functionality.



---



17. SPORTS CENTER



Sports must be a real sports experience, not simply another news category.



Support where reliable data exists:



- Football

- Cricket

- Basketball

- Tennis

- Formula 1

- MotoGP

- Baseball

- American Football

- Rugby

- Golf

- Boxing

- MMA

- Athletics

- Esports



Display real:



- Live events

- Upcoming events

- Results

- Standings

- Teams

- Players

- Competitions

- Sports news



Never invent scores.



---



18. CRICKET



Make cricket a first-class experience.



Display real information where available:



- Teams

- Score

- Innings

- Overs

- Wickets

- Run rate

- Required run rate

- Match status

- Tournament

- Venue



Example UI structure:



TEAM A

245/7

48.2 overs



VS



TEAM B

180/4

35.1 overs



LIVE



Only display values supplied by the sports provider.



---



19. FOOTBALL



Support real:



- Live matches

- Fixtures

- Results

- Standings

- Competitions

- Teams

- Football news



Support major leagues where data is available, but do not hard-code the system to only a fixed list of competitions.



---



20. SPORTS DETAIL



Create:



Sports Home

→ Sport

→ League/Competition

→ Match

→ Match details



Match detail may contain:



- Teams

- Score

- Status

- Competition

- Venue

- Time

- Statistics

- Related news



Only display statistics when real data exists.



---



21. SEARCH



Create global search for:



- Articles

- Topics

- Countries

- Categories

- Teams

- Sports

- Sources



Search suggestions while typing.



Example:



User types:



"Apple"



Suggestions:



- Apple latest news

- Apple technology

- Apple stock

- iPhone

- Apple AI



Results show:



- Real article image

- Title

- Source

- Date

- Category



Filters:



- Latest

- Relevance

- Category

- Country

- Source

- Date



Add voice search only if the platform supports it reliably.



---



22. ARTICLE PAGE



Create a premium article reading experience.



Display:



- Real article-specific image

- Category

- Headline

- Summary

- Source

- Author if available

- Publication time

- Bookmark

- Share

- Text-size controls

- Reading time

- Related stories

- More from source

- Read original article



If author is unavailable, hide the author.



Never display:



"Author: Unknown"



---



23. COPYRIGHT AND SOURCE ATTRIBUTION



Do not scrape or reproduce copyrighted articles beyond what the provider/API permits.



If only title/description/image/link are supplied:



Display the available information.



Then provide:



Read full story



which opens the original publisher.



Always preserve:



- Source name

- Original article URL



Never pretend an aggregated summary is the complete publisher article.



---



24. READING MODE



Provide a distraction-free reading mode.



Features:



- Adjustable text size

- Comfortable line spacing

- Light reading mode

- Dark reading mode

- Bookmark

- Share

- Estimated reading time

- Open original article



---



25. RELATED STORIES



At the bottom of articles:



Related Stories



and:



More From This Source



Use real articles.



Do not repeatedly recommend the exact same story.



---



26. DUPLICATE STORY DETECTION



Multiple publishers may cover the same event.



Create basic story clustering using:



- title similarity

- topic similarity

- entities

- publication time

- category

- source information



Example:



Major earthquake reported



5 sources



Reuters

BBC

AP

CNN

Al Jazeera



Each source must retain its original link.



Do not claim sources cover the same event unless there is reasonable evidence.



---



27. TRENDING



Create a trending system using sensible factors such as:



- Recency

- Popularity

- Topic relevance

- Number of related sources

- Search activity where available

- Sports importance

- Source diversity



Do not rely only on clicks.



Avoid repeatedly showing duplicate coverage.



---



28. PERSONALIZATION



Create onboarding.



Page 1:



WORLD NEWS



"Everything happening around the world."



Page 2:



Choose your interests



Page 3:



Choose countries



Page 4:



Choose sports and teams



Page 5:



Notifications



Final:



Your WorldPulse is ready.



Allow Skip.



Interests may include:



- World

- Technology

- Sports

- Cricket

- Football

- Gaming

- Business

- Science

- Entertainment

- Politics



---



29. PERSONALIZED FEED



Create:



Your News



Ranking factors:



- Selected interests

- Followed topics

- Followed teams

- Country preferences

- Recency

- Popularity

- Relevance

- Source diversity



Maintain diversity so the user is not trapped in one topic.



---



30. BOOKMARKS



Bookmarks must work everywhere:



- Home

- Category

- Search

- Article

- Sports news

- Discover



Saved page:



- Real article image

- Title

- Source

- Date

- Category

- Saved date



Support:



- Remove

- Search

- Filter



---



31. READING HISTORY



Track:



articleId

viewedAt



Allow:



- Recently read

- Clear history

- Disable history



Respect privacy.



---



32. SHARING



Use native/browser sharing where available.



Share message:



Article title

Source

Original article URL



---



33. NOTIFICATIONS ARCHITECTURE



Prepare notification architecture for:



- Breaking News

- Sports

- Favorite Teams

- Personalized News

- Daily Briefing

- Match Results



Settings:



- Breaking news

- Sports

- Teams

- Technology

- Business

- World

- Daily briefing



Avoid excessive notifications.



Create an in-app notification center.



---



34. WEATHER



Optional small weather widget.



Only enable when an API is configured.



Show:



- City

- Temperature

- Condition

- Icon



Weather must never dominate the news experience.



---



35. LOCATION



Never require location permission just to use WorldPulse.



If permission is granted, use location for:



- Local news

- Regional recommendations

- Weather

- Timezone

- Relevant sports



If denied:



Allow manual country selection.



---



36. THEMES



Support:



- Light

- Dark

- System



Dark mode must use a premium neutral background rather than simply inverting colors.



Light and dark modes should both be intentionally designed.



---



37. DESIGN SYSTEM



Create a unique WorldPulse visual identity.



Brand direction:



- Deep blue

- Electric blue accent

- Restrained accent usage

- Strong typography

- Rounded cards

- Subtle elevation

- Clean spacing

- Modern icons

- High contrast

- Professional imagery



Category accents may be subtle.



Avoid:



- Excessive gradients

- Excessive glassmorphism

- Excessive shadows

- Childish visuals

- Tiny text

- Excessive animations

- Clutter



---



38. LOGO



Create a professional WorldPulse logo concept.



Concept:



Globe + pulse/wave



The logo should communicate:



- Global information

- Live updates

- Technology

- Connectivity



Use it consistently in:



- Header

- Splash

- PWA

- App icon

- Favicon



Do not use tiny text inside the launcher icon.



---



39. SPLASH



Minimal splash:



WorldPulse



"Stay informed. Stay connected."



Do not create a long artificial splash delay.



---



40. COMPONENT ARCHITECTURE



Create reusable components such as:



AppHeader

BottomNavigation

NewsCard

HeroStory

BreakingNewsCarousel

HeroCard

StandardCard

CompactCard

HorizontalCard

SportsCard

TopicCard

ArticlePage

SearchBar

SearchSuggestions

BookmarkButton

ShareButton

SportsMatchCard

ScoreCard

CountrySelector

TopicChip

NotificationItem

LoadingSkeleton

ErrorState

EmptyState

ThemeSelector



Avoid duplicated UI.



---



41. STATE MANAGEMENT



Separate:



- Server state

- UI state

- Authentication state

- Preferences

- Cached data

- Bookmarks



Use the framework's appropriate state-management approach.



Avoid unnecessary global state.



---



42. DATABASE



If the available full-stack environment supports a database, implement a clean schema.



Suggested entities:



User

UserPreferences

Article

Bookmark

ReadingHistory

FollowedTopic

FollowedTeam

Notification

Source



Important fields include:



User

id

email

displayName

avatar

createdAt



Article

id

title

description

content

imageUrl

sourceName

sourceUrl

publishedAt

category

country

language

tags



Bookmark

id

userId

articleId

createdAt



ReadingHistory

id

userId

articleId

viewedAt



FollowedTopic

userId

topic



FollowedTeam

userId

teamId



Notification

id

userId

type

title

message

articleId

createdAt

read



Add appropriate indexes for:



- publishedAt

- category

- country

- source

- article ID

- user ID

- topic

- team ID



---



43. BACKEND RESPONSIBILITIES



Backend should handle:



- News fetching

- Provider normalization

- Caching

- Deduplication

- Categorization

- Ranking

- Search

- Sports API access

- Authentication

- Bookmarks

- Preferences

- Notifications

- Rate limiting

- Validation

- Secure API credentials



---



44. API ROUTES



Where appropriate, create endpoints similar to:



GET /api/news/latest

GET /api/news/breaking

GET /api/news/trending

GET /api/news/category/:category

GET /api/news/country/:country

GET /api/news/search

GET /api/news/article/:id



GET /api/sports/live

GET /api/sports/upcoming

GET /api/sports/results

GET /api/sports/:sport

GET /api/teams/:id



GET /api/bookmarks

POST /api/bookmarks

DELETE /api/bookmarks/:id



GET /api/preferences

PUT /api/preferences



GET /api/notifications

POST /api/notifications/read



Use proper validation and HTTP methods.



---



45. ERROR RESILIENCE



One failed service must not crash the application.



For example:



If Sports API fails:



→ News continues working.



If Technology news fails:



→ World news continues working.



If one image fails:



→ Only that image falls back.



Use user-friendly messages.



Never expose raw API errors.



---



46. CACHING AND OFFLINE



Cache:



- Recent articles

- Categories

- Bookmarks

- Preferences

- Recently loaded sports data



When offline:



Display:



You're offline



"Showing your saved and recently cached stories."



Button:



Try Again



Allow users to:



- Read cached stories

- View bookmarks

- View preferences

- Browse previously loaded content



Never pretend cached data is live.



Clearly distinguish stale data where appropriate.



---



47. LOADING STATES



Never show blank screens.



Create skeleton loaders for:



- Hero

- Article cards

- Sports cards

- Search

- Categories

- Article page

- Discover



---



48. EMPTY STATES



Examples:



Saved:



"Your saved stories will appear here."



Search:



"No stories found."



Topics:



"Follow topics to personalize your feed."



Sports:



"No live events right now."



Make empty states attractive and useful.



---



49. PERFORMANCE



Optimize for low-to-mid-range Android devices.



Prioritize:



- Fast startup

- Low memory usage

- Lazy image loading

- Pagination

- Efficient API calls

- Caching

- Minimal re-renders

- Small assets

- Limited animation



Do not load hundreds of articles at once.



Use pagination/infinite scrolling.



---



50. RESPONSIVE DESIGN



Primary target:



Android phones.



Also support:



- Small phones

- Standard phones

- Large phones

- Tablets

- Desktop browser



On larger screens, use appropriate multi-column layouts.



Target mobile widths around:



360px

390px

412px

430px



No horizontal overflow.



---



51. ANDROID-FIRST UX



The application should feel like a native Android application even if implemented as a web/PWA application.



Use:



- Touch-friendly controls

- Safe-area support

- Bottom navigation

- Mobile-friendly dialogs

- Android-style interactions

- Appropriate tap targets

- Responsive layouts



---



52. PWA



If supported by the project, configure:



- Web manifest

- App icons

- Maskable icon

- Theme color

- Standalone display

- Service worker

- Offline fallback

- Installability

- Mobile viewport



The web app must be suitable for later Android packaging.



---



53. ANDROID PACKAGE PREPARATION



Prepare the project for:



Package ID:



"com.worldpulse.news"



App name:



"WorldPulse"



Version:



"1.0.0"



Keep the package ID easy to change.



Do NOT convert this into a Windows application.



The target is:



Web/PWA → Android application



---



54. ANDROID BUILD DOCUMENTATION



Create:



"ANDROID_BUILD.md"



Document:



1. Deploying the web application

2. HTTPS requirements

3. PWA installation verification

4. Digital Asset Links

5. Android project generation

6. Package ID configuration

7. Debug APK generation

8. APK installation/testing

9. Release signing key

10. Signed AAB generation

11. Google Play Console upload process

12. Versioning



Do not claim Play Store compliance unless it has actually been tested.



---



55. SRI LANKA SUPPORT



WorldPulse is global, but provide strong support for Sri Lankan users.



Support:



- Sri Lanka news

- Colombo/local news where data exists

- Sri Lankan sports

- Cricket

- Future Sinhala localization

- Future Tamil localization



Users anywhere should be able to manually select Sri Lanka.



Do not make the application Sri Lanka-only.



---



56. INTERNATIONALIZATION



Initially:



English



Do not hard-code UI strings throughout components.



Prepare for:



- Sinhala

- Tamil

- Hindi

- Spanish

- French

- Arabic

- Japanese

- Chinese



---



57. ACCESSIBILITY



Implement:



- Good contrast

- Scalable text

- Accessible buttons

- Semantic elements

- Screen-reader labels

- Keyboard navigation where applicable

- Reduced-motion consideration



Never rely only on color.



---



58. SETTINGS



Create:



Appearance



- Light

- Dark

- System



Notifications



- Breaking

- Sports

- Teams

- Topics

- Daily briefing



Content



- Preferred categories

- Preferred countries

- Language



Privacy



- Reading history

- Personalization

- Location



Data



- Clear cache

- Clear history



About



- Version

- Privacy policy

- Terms

- Sources

- Licenses



---



59. ADMIN DASHBOARD



If supported by the backend environment, create a protected admin area.



Admin functions:



- API health

- News ingestion status

- Failed providers

- Source management

- Category management

- Featured stories

- Basic usage statistics



Normal users must not access admin functions.



---



60. API HEALTH



Monitor:



- News API

- Sports API

- Database

- Cache

- Authentication

- Notification service



Display internally:



- ONLINE

- DEGRADED

- OFFLINE



Never expose secrets.



---



61. NO FAKE FUNCTIONALITY



This is mandatory.



Every visible button must actually work.



A button must:



- Navigate

- Open a dialog

- Trigger a function

- Perform an API operation

- Perform a local operation



If a feature cannot be implemented correctly, remove it rather than creating a fake button.



---



62. NO FAKE DATA



Never fabricate:



- News

- Sports scores

- Match results

- Statistics

- Sources

- Article dates

- Images



If an external API is unavailable:



Use cached real data where possible.



If controlled demo data is absolutely necessary during development, isolate it clearly as demo data and never present it as real news.



---



63. ARTICLE IMAGE TEST PLAN



Explicitly verify:



Test 1



Valid image URL



→ Actual image displayed.



Test 2



Missing image URL



→ Category fallback.



Test 3



Broken image URL



→ Category fallback.



Test 4



Invalid image URL



→ Category fallback.



Test 5



Multiple articles with different images



→ Each displays the correct image.



Test 6



Article page



→ Same article-specific image as its card.



Test 7



Search results



→ Each result uses its own image.



Test 8



Saved articles



→ Correct original article image.



Test 9



Sports news



→ Correct article image.



Test 10



Refresh



→ Images remain correctly associated with their articles.



---



64. REQUIRED SCREENS



Implement at minimum:



1. Splash

2. Onboarding

3. Home

4. Discover

5. Category

6. Article

7. Sports

8. Sport detail

9. Team detail

10. Match detail

11. Search

12. Search results

13. Saved

14. Reading history

15. Notifications

16. Profile

17. Settings

18. Country news

19. Topic page

20. Source page

21. Offline state

22. Error state

23. Admin dashboard where supported



---



65. USER FLOWS



New user:



Splash

→ Onboarding

→ Interests

→ Countries

→ Sports

→ Notifications

→ Home



Returning user:



Splash

→ Home



Search:



Home

→ Search

→ Query

→ Results

→ Article



Sports:



Sports

→ Sport

→ Competition

→ Match

→ Match details



Bookmark:



Article

→ Bookmark

→ Saved



Country:



Discover

→ Country

→ Country news



Topic:



Discover

→ Topic

→ Topic news



---



66. SECURITY



Implement appropriate:



- Input validation

- Authentication checks

- Authorization

- Rate limiting

- Secure environment variables

- Safe error handling

- CORS configuration where necessary

- Injection protection

- URL validation

- Metadata validation

- HTML sanitization

- Safe remote content handling



Never execute arbitrary HTML/scripts received from news sources.



---



67. PERFORMANCE TEST



Verify:



- Fast initial load

- No unnecessary API calls

- Images lazy-load

- Pagination works

- Cached content works

- Mobile layout remains smooth

- Sports refresh does not hammer APIs

- Breaking news refresh uses sensible intervals

- No memory-heavy effects



Respect API rate limits.



---



68. FINAL VISUAL DIRECTION



The first impression should be:



«"Wow, this looks like a professional global news application."»



WorldPulse should feel:



- Premium

- Fast

- Modern

- Intelligent

- Trustworthy

- Global

- Information-rich

- Easy to navigate

- Visually impressive

- Uncluttered



It must NOT look like:



- A generic AI-generated website

- A coding prototype

- A static dashboard

- A template with fake data



---



69. BUILD ORDER



Follow this order:



Phase 1



Inspect existing project.



Fix architecture and design system.



Fix article image pipeline.



Phase 2



Home + real news API + normalized articles + article pages.



Phase 3



Categories + Discover + countries + topics + search.



Phase 4



Sports + cricket + football + match details.



Phase 5



Authentication + database + bookmarks + preferences.



Phase 6



Personalization + recommendations + duplicate clustering.



Phase 7



Notifications + caching + offline.



Phase 8



Accessibility + security + performance.



Phase 9



PWA + Android packaging preparation + final visual polish.



---



70. FINAL VERIFICATION



Before declaring the project complete, verify:



- Real news data works

- Article-specific images work

- No universal image is reused

- Image fallbacks work

- Image failures are handled

- Categories work

- Search works

- Discover works

- Countries work

- Topics work

- Sports work

- Cricket works

- Football works

- Match screens work

- Article pages work

- Bookmarks work

- Reading history works

- Personalization works

- Settings work

- Dark mode works

- Light mode works

- Mobile layout works

- Tablet layout works

- Desktop layout works

- Loading states work

- Empty states work

- Error states work

- Offline architecture works

- API keys are protected

- Backend functions correctly

- Database operations work

- No major button is non-functional

- No fake news remains

- No fake sports scores remain

- No fake images are presented as article images

- PWA configuration works

- Android packaging documentation exists

- Application starts successfully from a clean environment



---



71. MOST IMPORTANT INSTRUCTION



Do not merely describe the implementation.



Actually modify and build the project.



Start by inspecting the existing WorldPulse codebase.



Identify why the same image is being displayed for multiple articles.



Fix the underlying data pipeline first.



Then redesign the UI around real article imagery.



Keep working functionality where possible.



Refactor broken components when necessary.



Do not unnecessarily rewrite working backend code.



Prioritize real functionality over decorative features.



---



FINAL TARGET



Build:



WorldPulse



A professional, real-data, global news and sports platform with:



- Real news

- Real article imagery

- Real source attribution

- Personalized feeds

- Search

- Categories

- Countries

- Topics

- Sports

- Cricket

- Football

- Bookmarks

- Reading history

- Notifications architecture

- Offline support

- Caching

- Dark/light themes

- Secure backend

- Responsive mobile-first design

- PWA support

- Android packaging readiness



The final result must be suitable for deployment and continued development toward a real Android application.



Do not stop at the frontend. Build the complete working application supported by the available Lovable environment.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://worldpulsenewsworldwide.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/db9793d2-589a-46cd-ac57-7638e9584f02).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
