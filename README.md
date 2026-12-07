# Mistral Test Webpage

Prosta strona statyczna (HTML + CSS + JS) służąca do testowania agenta kodującego.

## Uruchomienie lokalnie

Otwórz `index.html` w przeglądarce albo uruchom prosty serwer:

```bash
python3 -m http.server 8000
```

i wejdź na http://localhost:8000.

## Przebudowa modułu WASM (po zmianie `rust/counter/`)

```bash
cargo build --release --target wasm32-unknown-unknown --manifest-path rust/counter/Cargo.toml
cp rust/counter/target/wasm32-unknown-unknown/release/counter.wasm counter.wasm
```

Wymaga celu: `rustup target add wasm32-unknown-unknown`.

## Funkcje

- Interaktywny licznik z przyciskami dodawania i odejmowania (stan w `localStorage`),
  którego logika działa w **WebAssembly skompilowanym z Rusta** (`rust/counter/`),
  z awaryjnym fallbackiem w czystym JS
- Lista zadań: dodawanie, odhaczanie, usuwanie (stan w `localStorage`)
- Ciemny motyw, responsywny layout bez zewnętrznych zależności
