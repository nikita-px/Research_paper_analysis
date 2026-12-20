import re

with open('cleaned_start.txt', 'r', encoding='utf-8') as f:
    text = f.read()

abstract_match = re.search(
    r'(?:^|\n)\s*(abstract(?:s)?)[\s.:—-]*(.*?)(?=\n\s*(?:keywords|key\s+words|introduction|1\.\s+introduction|i\.\s+introduction|\d\.\s+introduction|research\s+question|background|literature\s+review|methodology|method|methods)\b|\Z)', 
    text, 
    re.IGNORECASE | re.DOTALL
)

if abstract_match:
    print("MATCH FOUND!")
    print("Group 1:", repr(abstract_match.group(1)))
    print("Group 2 (length):", len(abstract_match.group(2).split()))
    print("Group 2 text:")
    print(abstract_match.group(2))
else:
    print("NO MATCH!")
