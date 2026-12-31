<!-- learn-with-phoebe hub banner -->
> ### 📚 Part of [**Learn with Phoebe**](https://phoebefu6.github.io/learn-with-phoebe/)
> The shelf of 284 free, hands-on courses on AI, data, and the craft around them. **[Browse every course ↗](https://phoebefu6.github.io/learn-with-phoebe/)**
<!-- /learn-with-phoebe hub banner -->

# learn-cdp-crm-lifecycle-with-phoebe

Six 45-minute sessions on customer data platforms and lifecycle messages: how one customer profile becomes the right message at the right time. By Phoebe Fu.

1. One customer, five systems
2. What a CDP does, and does not
3. Build the audience
4. Sending it back out: reverse ETL (the bench)
5. Journeys: welcome, repeat, win back
6. Consent, frequency and proof

## Run it

Static HTML, no build step and no network needed for the widgets. Serve the folder and open `index.html`:

    python3 -m http.server 8000

## Check the numbers

    node materials/cdc-canon.js > node.json
    python3 materials/cdc_reference.py > python.json                    # needs numpy, takes about two minutes
    python3 materials/compare_canon.py python.json node.json            # must report 0 mismatches
    python3 materials/compare_canon.py python.json node.json --plant    # must fail

## Licences and data

- Kettle & Co, its customers, consent records and response rates are constructed. No real person or company data is used.
- Product documentation, laws and papers are linked and summarised, not copied. Product names belong to their owners.
- Nothing here is legal advice.
