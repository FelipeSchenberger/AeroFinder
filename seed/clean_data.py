import json
import re
import os

input_file = r'C:\Users\LENOVO\Documents\code\nsql\seed\data_trasport.json'
output_file = r'C:\Users\LENOVO\Documents\code\nsql\seed\data_trasport.json'

def is_valid_iata(code):
    if not code: return False
    return bool(re.match(r'^[A-Z]{3}$', str(code)))

def clean():
    print("Reading file...")
    with open(input_file, 'r', encoding='utf-8') as f:
        content = f.read()

    print("Parsing objects...")
    matches = re.finditer(r'\{[\s\S]*?\}', content)
    
    cleaned_data = []
    seen_iatas = set()
    processed = 0
    
    for match in matches:
        processed += 1
        obj_str = match.group(0)
        try:
            obj = json.loads(obj_str)
            
            name = str(obj.get('name', '')).strip()
            city = str(obj.get('city', '')).strip()
            iata = str(obj.get('iata_faa', '')).strip()
            icao = str(obj.get('icao', '')).strip()
            
            # Rule 1: Name and City are actually required by schema
            if not name or not city:
                continue

            # Rule 2: Si IATA e ICAO están ambos vacíos, borrar
            if not iata and not icao:
                continue
            
            # Rule 3: IATA mal escrito o duplicado
            if iata:
                if not is_valid_iata(iata) or iata in seen_iatas:
                    continue
                seen_iatas.add(iata)
            
            # Rule 4: Ensure lat/lng are present and are numbers
            try:
                float(obj.get('lat', 0))
                float(obj.get('lng', 0))
            except (ValueError, TypeError):
                continue

            cleaned_data.append(obj)
        except Exception:
            continue

    print(f"Processed {processed} objects. Found {len(cleaned_data)} unique and valid ones.")
    
    print("Writing cleaned data...")
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(cleaned_data, f, indent=3)

    print("Done.")

if __name__ == "__main__":
    clean()
