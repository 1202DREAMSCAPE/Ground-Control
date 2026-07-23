# 📡 Ground Control Sharing Format

This document details how Ground Control custom coffee recipes are encoded, exported, and imported as shareable text codes.

---

## 📦 The Sharing Payload

When a user exports a custom recipe, the app compiles the recipe's metadata into a standard JSON structure:

```json
{
  "name": "My Custom Brew",
  "description": "A secret delicious recipe.",
  "ingredients": ["Coffee Beans", "Hot Water", "Cinnamon"],
  "instructions": [
    "Grind coffee beans.",
    "Add a pinch of cinnamon to the grounds.",
    "Brew using a pour over."
  ],
  "category": ["Custom", "Hot"],
  "method": "Pour Over"
}
```

---

## 🔒 Encoding Process

To convert the JSON object into a single string of text that is easy to copy and share, Ground Control uses Base64 encoding.

### UTF-8 Handling
To prevent issues with special characters (like emojis or accented letters), the string is first escaped before encoding:

```typescript
const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(exportData))));
```

This transforms the JSON string into an ASCII-only Base64 string that can be sent anywhere.

---

## 📥 Decoding and Import Logic

When a user imports a code, Ground Control reverses the process:

1.  **Decode Base64:** Decodes the Base64 string back into a JSON string:
    ```typescript
    const jsonStr = decodeURIComponent(escape(atob(code)));
    const data = JSON.parse(jsonStr);
    ```
2.  **Validation:** Verifies that required fields (`name`, `ingredients`, `instructions`) are present.
3.  **Generate ID:** Assigns a new unique ID prefixed with `custom-` using `Date.now()` to avoid ID conflicts.
4.  **Auto-Create Ingredients:** Scans the imported recipe's ingredients list. Any ingredients that are not part of the default ingredient list or the user's custom ingredients list are automatically added to the user's local ingredient library, complete with a default emoji (`🥣`) and a dynamically generated pastel cup color.
5.  **Save to local storage:** Saves the new list to `groundcontrol_custom_recipes`.
