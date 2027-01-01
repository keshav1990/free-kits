# Example

Sample Desk is made up. The output is real.

## What it asks

Say **make me a reel about calls after closing time**. It asks once for your brand, and only for what you didn't say:

| Question | Sample answer |
|---|---|
| Name | Sample Desk |
| One line about you | Less typing, more helping |
| Website | example.com |
| Button text | Message us |
| Topic, if you gave none | Calls after closing time |

## The script

`videos/after-hours.json`

```json
{
  "format": "points",
  "n": 7,
  "caption": "Who answers after 4:30?",
  "beats": [
    { "k": "rain", "a": ["4:31 PM. / Phone rings.", "No heat,Leak,New job"], "say": "The office closes at 4:30. The calls don't." },
    { "k": "say", "a": ["S", "I read the note and called back."], "say": "A phone assistant takes a note and texts it to you." },
    { "k": "cta", "a": ["Who answers / after 4:30?"], "say": "Who answers your phone after 4:30?" }
  ]
}
```

## The check

With "We guarantee 80% more jobs when a phone assistant answers." in the second beat:

```
after-hours: fix this first
  - it has a result in numbers. Remove it, or add "proof" that says where it comes from
  - it has a guarantee. Remove it, or add "proof" that says where it comes from
```

With the script above, `node make.mjs check after-hours` says:

```
after-hours: script OK
```

## The result

`node make.mjs look after-hours` draws every scene. `film` makes the video.

![The three scenes](example.jpg)
