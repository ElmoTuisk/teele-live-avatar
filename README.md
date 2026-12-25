<div align="center">

# Teele

**A photoreal 3D presenter who looks at you, listens, and answers in Estonian. Live, in an ordinary browser.**

<img src="docs/teele-live.webp" width="860" alt="Teele speaking on her page: a blond woman in a white fur coat with a microphone, Tallinn at night behind her">

[Watch the video with sound](docs/teele-greeting-and-weather.mp4) · [How Teele was made: the 3D AI avatar skill](https://github.com/ElmoTuisk/3d-ai-avatar-skill)

</div>

Teele is an invented person. Nothing here is a video that gets played: the page moves a real 3D head on your graphics card, 119–144 pictures a second on a laptop, with the light, skin and hair of a film render.

|  |  |
|---|---|
| **Talks with you** | Speak or write. An [ElevenLabs](https://elevenlabs.io) agent listens and answers; Teele's lips follow the letters of the voice |
| **Answers quickly** | First sound after 0.75 s when you write and 1.15 s when you speak (measured in a real call) |
| **Lets you interrupt** | Start talking and she stops at once and listens |
| **Is never still** | Breathing, blinking, small nods, eyes that wander from one of your eyes to the other and now and then away |
| **Keeps your key safe** | The API key lives in the memory of a small server on your own computer. It never reaches the page, a file or a log |

<img src="docs/teele-chat.jpg" width="860" alt="A conversation with Teele: chat in the lower left corner, Teele answering in the middle, her words appearing beside her as she says them">

## Try it

You need [Deno](https://deno.com) and a browser with WebGL 2 (any current one).

```
git clone https://github.com/ElmoTuisk/teele-live-avatar
cd teele-live-avatar
deno run --allow-net=127.0.0.1,api.elevenlabs.io --allow-read=. server.js
```

Open <http://localhost:8770>. On Windows you can double-click `Ava Teele.cmd` instead.

- **Without an account:** the two ready-made clips, *Kuula tervitust* and *Kuula ilmateadet*. Or choose *Ühenda ElevenLabs* and then *Proovi harjutusagendiga*: a practice agent that hears you and always answers with one of the clips.
- **With an ElevenLabs agent:** *Ühenda ElevenLabs*, then your agent ID and, for a private agent, your API key. A call uses the minutes of your account.
- **Without the server:** the folder also works as a plain web page, for example on GitHub Pages. Then only the clips are there and the call button is hidden.

The page speaks Estonian. The agent speaks whatever you set in ElevenLabs; pick a model that knows the language and turn on the events `audio`, `interruption`, `agent_response` and `user_transcript`.

## How it works

```mermaid
flowchart LR
  subgraph B["Blender, once"]
    H["3D head: skin, eyes, 40 mm of fur"] --> R["10 faces and 6 mouths, rendered with Cycles"]
    H --> S["shape and how every slider moves it"]
  end
  subgraph P["Browser, every picture"]
    V["voice and letter times"] --> L["lips"]
    K["behaviour: gaze, blinks, nods, smile"] --> M["face of this moment"]
    L --> M
    M --> G["WebGL 2: the rendered faces lie on the moving shape and blend"]
  end
  R --> G
  S --> M
  A["ElevenLabs agent"] <--> D["small local server, holds the key"]
  D -- "signed address" --> P
  A <-- "sound both ways" --> V
```

A game engine would have to imitate skin and hair in a few milliseconds. This page doesn't try. Ten faces were rendered in full quality, one for rest, five vowels, closed lips, F, a smile and a smiling E. Each is projected onto the same moving 3D shape. At every moment the page works out
which of them the current face is closest to, separately for the mouth and the eyes, and mixes them there. So the skin has the light of a film render and still moves freely.

| File | Does |
|---|---|
| `rakendus.js` | the page: chat, call button, connection screen, clips |
| `teele/lava.js`, `klaas.js` | draws Teele and the blurred glass with WebGL 2 |
| `teele/nagu.js` | lip solver: closes the lips on every M, B and P |
| `teele/kone.js` | letters to mouth movements |
| `teele/kaitumine.js`, `pilk.js` | behaviour and gaze |
| `teele/heli.js`, `mikrofon.js`, `vestlus.js` | sound with an exact clock, microphone, the call |
| `server.js` | local server, connection, practice agent |
| `mudel/` | Teele: shape (21 MB) and rendered layers |
| `abi/` | the Blender and Python scripts that made `mudel/`, and tests. They need Teele's original files, which are not here; for your own avatar use the [skill](https://github.com/ElmoTuisk/3d-ai-avatar-skill) |

File names and page texts are in Estonian: *heli* sound, *kõne* call, *nägu* face, *pilk* gaze, *lava* stage.

## Good to know

- Made by a person and Claude together. Tested on Windows with Edge and Helium and an RTX 5060 laptop. Phones and weaker graphics cards have not been measured.
- The page sends sound only to ElevenLabs, only during a call. The practice agent sends nothing anywhere.
- The mark on the microphone belongs to the TV channel Kanal 2 and is not part of any licence here. This is not an official page of the channel.
- Teele is based on no real person. The face was shaped in [FaceBuilder](https://keentools.io/products/facebuilder-for-blender) from invented, AI-made pictures. The way it smiles was learned from Google's [GNM Head](https://github.com/google/GNM) (Apache 2.0), and the skin, eyes, hair and fur were made in Blender.
