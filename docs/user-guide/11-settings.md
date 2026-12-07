# Settings

Route: `/settings`

Settings is divided into User Preferences, Data Management, Training, Notifications, Privacy, Mocap, and AI Settings. Changes are saved for the current browser/account as applicable.

![User Preferences in Settings](images/11-settings.png)

Use the buttons on the left to switch categories. **Reset Category** asks for confirmation before restoring that category’s settings to their defaults.

## User Preferences

| Control | What it does |
| --- | --- |
| Theme: Light / Dark / System | Selects the app color scheme. System follows the operating-system preference. |
| Light mode brightness | Adjusts the light-theme background intensity. It takes effect in light mode. |
| Units: Metric / Imperial | Saves the preferred units. Session and Analytics distances still display in meters or kilometers. |
| Date format | Selects MM/DD/YYYY, DD/MM/YYYY, or YYYY-MM-DD. |
| Time format | Selects 12-hour or 24-hour time. |
| Language | Saves a preferred language. The built-in interface uses English labels. |
| Default chart type | Saves a preferred chart type. Individual charts have their own display controls. |
| Enable animations | Saves the animation preference. |
| Show default prompt suggestions | Controls built-in AI Coach suggestions. |
| Custom prompt suggestions | Saves one custom suggestion per line for AI Coach. |

## Data Management

![Account summary and settings download controls in Data Management](images/11-settings-data-management.png)

### Downloads

| Control | Contents | How to use the file |
| --- | --- | --- |
| Download account summary (JSON) | Server-saved profile, workouts, selected stroke fields and other listed records. Credentials, original files and MoCap recordings are excluded. | Use it to inspect your account data. It cannot restore an account. [Included and excluded fields](../account-summary-export.md) |
| Export Settings | The current browser settings as plain JSON. This can include your OpenAI API key, SmartRow email and password, and personal AI context. | Keep the file private. |

**Import Settings** loads the file into this browser. If you are signed in, it can also overwrite account settings, including your personal AI context and your choice about sharing detailed posture data. During import, the OpenAI key and SmartRow credentials stay in this browser.

### Storage and clearing data

| Control | Effect |
| --- | --- |
| Storage Usage | Shows the app server's estimate for the listed data. If that request fails, the screen falls back to a browser-storage estimate. |
| SmartRow email / password | Saves your portal credentials in this browser. **Sync Now** sends them to your Rowing Tracker server to sign in to SmartRow and download your exports. The Data Management reset keeps these credentials. To remove them, clear both input fields. |
| Clear Sessions | Clears the workout list held in this browser. Workouts saved on the server can load again. To delete a saved workout, use **Delete** in its [session detail](03-sessions.md#session-detail). |
| Clear Chat History / Clear Training Plans | Removes local browser entries for that category. Server-saved conversations and plans remain available when reloaded. |
| Clear Insights Archive | Deletes archived insights from the account after confirmation. The current batch is kept. |

## Training

![Training settings](images/11-settings-training.png)

| Control | What it does |
| --- | --- |
| Heart-rate Zone 1–5 minimum/maximum | Defines the five displayed training intensity ranges. |
| Weekly goal type | Uses Sessions, Distance, or Duration as the weekly target unit. |
| Weekly target | Sets the numeric goal for the chosen type. |
| Rest Day Alerts | Saves the rest-day alert preference. |
| Enable Training Adaptation | Saves the training adaptation preference. |

## Notifications

![Notification settings](images/11-settings-notifications.png)

The account saves the five checkboxes for session reminders, weekly progress, achievements, training plans and adherence. The email switch, address and delivery frequency return to their defaults when the app reloads your account settings. The app does not send scheduled notification emails. Account verification and password recovery use separate email flows.

## Privacy

![Privacy settings](images/11-settings-privacy.png)

The privacy switches and the session and chat retention periods return to their defaults when the app reloads your account settings. **Anonymous Data Sharing**, **Usage Analytics** and **Crash Reports** do not start a telemetry service. Signed-in features still use the app server with **Local Storage Only** selected. The retention periods are in days. The app does not automatically delete data at those ages.

Cloud AI has a separate opt-in under [AI Settings](#ai-settings).

## Mocap

![The five adjustable posture fault thresholds](images/11-settings-mocap.png)

| Threshold card | What it measures |
| --- | --- |
| Rounded Back at Catch | Back angle at the catch, with warning and critical cutoffs. |
| Early Arm Bend | How many frames arm bend begins before leg extension completes. |
| Back Opens Before Legs | How many frames torso opening precedes the leg drive. |
| Excessive Layback | How far the torso leans back at the finish. |
| Slow Recovery Ratio | Recovery duration divided by drive duration. |

The reset icon on a card restores its thresholds. **Reset all** in **Posture Fault Thresholds** immediately restores all five sets of thresholds. Cue verbosity and audio keep their own settings. The page-level **Reset Category** asks for confirmation before resetting the whole category.

## AI Settings

Turn on **Enable Cloud AI Features**, enter your own OpenAI API key and save it. The key is stored in this browser. OpenAI bills your account directly. Without your key, OpenAI features are off. Workout import, statistics and webcam posture tracking still work.

**Hosted AI unavailable** means the key field is disabled in this build. When running from source, set `NEXT_PUBLIC_AI_MODE=personal` in `.env.local` and restart the dev server. For a production build, set it before building the app.

The macOS installer in development currently builds without this flag. Its key field will become available when the installer is built with `personal`. Both distributions require the rower's own key for OpenAI features. [Distribution and AI policy](../prd.md#distribution-and-ai-policy)

![AI provider and model settings](images/11-settings-ai.png)

| Control or active element | What it does | State or caution |
| --- | --- | --- |
| Enable Cloud AI | Enables features that call the configured AI provider. | Prompt/file content may leave the local device. |
| Posture Analysis Data Sharing | Allows a detailed OpenAI request to include per-stroke measurements. | With cloud AI enabled, the default is a fault summary. Raw pose frames and video are excluded. [Exact fields](../adr/0004-cloud-ai-mocap-payload-tiers.md) |
| Add / Replace API key | Opens the masked key editor. Save stores it; Cancel discards the edit. | Sensitive secret. |
| Eye icon | Reveals or hides the key while editing. | Avoid revealing it on a shared screen. |
| Remove API key | Deletes the saved provider key. | **Destructive.** |
| OpenAI Platform | Opens the provider's API-key page in a new browser destination. | External link. |
| Test | Tests whether the saved key/provider configuration works. | Makes a provider request. |
| Model / reasoning / verbosity selectors | Configures Chat, Insights, Plans, Personal Context, Achievement Stories, and Award Suggestions separately. | Provider availability and cost vary by model. |
| Image model / quality / size / palette | Configures achievement and story image generation. | Image generation may incur provider cost. |
| Global Max Tokens | Caps supported text-generation output. | Affects response length and possible cost. |
| Personal raw information | Stores optional free text that can inform generated context. | Potentially sensitive; include only what AI features should use. |
| Memory document checkboxes | Selects Coach Memory documents used to generate personal context. | Selected content may be sent to the provider. |
| Generate AI Context | Creates context from the raw information and selected documents. | Makes an AI request and writes the result. |
| Clear | Removes the generated context. | **Destructive.** |
| Generated context editor | Allows direct edits to the effective personal context. | **Writes data.** |
| Prompt buttons | Open editors for System, Chat, Plan Generation, AI Insights, Award Suggestions, Chart Explanation, Story, Image, and Personal Context Generation prompts. | Advanced configuration affects future AI requests. |
| Reset to default / Cancel / Save | In a prompt editor, restores the default text, closes without saving, or saves the edited prompt. | Reset changes the editor; Save persists it. |

## Related modules

- SmartRow credentials are used by [Sync](09-sync.md).
- AI models, context, and prompts affect [AI Coach](07-ai-coach.md), [Insights](04-insights.md), [Training Plans](06-training-plans.md), and [Personal Records](05-personal-records.md).
- Technique thresholds affect [Mocap](08-mocap.md).
