# Musik i Metedagboken

## wrapped.mp3 – "Morgondimma"

Bakgrundsmusiken i *Mitt fiskeår* (bläddra) är ett eget stycke som gjorts för Metedagboken.
Den är syntetiserad direkt i kod, utan samplingar, loopar eller material från någon annan.
Skriptet som skapar den finns i `tools/komponera-wrapped.py`.

- Längd cirka 62 sekunder, spelas i slinga.
- 96 kbit/s MP3, cirka 0,75 MB.
- Rättigheter: Metedagboken. Ingen tredjepartslicens behövs.

Skapa om filen:

```
python3 tools/komponera-wrapped.py /tmp/wrapped.wav
ffmpeg -i /tmp/wrapped.wav -codec:a libmp3lame -b:a 96k wrapped.mp3
```

Byter man till en annan låt ska licensen tillåta användning i appen (till exempel CC0), och källa och licens ska skrivas här.
