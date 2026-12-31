# Course map - Customer Data Platform and CRM Lifecycle

Internal build record. Not linked from any page. Canon frozen 2026-12-31. Bucket: data, level 3, audience both. Prefix `cdc`.

Question: how does one customer profile become the right message at the right time? Case: Kettle & Co (constructed tea company, UK and Japan).

## Coverage

| # | Title | Parts | Widget | Build-along |
|---|---|---|---|---|
| 1 | One customer, five systems | five views; four kinds of facts; what each system adds | cdc-one | profile and next message for four people |
| 2 | What a CDP does, and does not | seven jobs; packaged or warehouse-native; not for sale | cdc-stack | job sheet, gaps and doubles |
| 3 | Build the audience | rule not list; missing dates; freshness and checks | cdc-audience | SQL rule and three checks |
| 4 | Sending it back out: reverse ETL | add/update/remove; limit and hold-out; six plans | cdc-bench | sync diff, hash hold-out |
| 5 | Journeys: welcome, repeat, win back | the road; open exit; what a journey adds | cdc-journey | one function for three journeys |
| 6 | Consent, frequency and proof | consent; two studies; forty quarters | cdc-may, cdc-proof | permission log, band calculator |

## Canon

Agreement: 1,294 values equal in JS and Python (by value). `--plant` changes two values, reports 2 mismatches, exits 1. Seed 20261231.
The two programs share the design and the random-number recipe, so they check the coding, not the assumptions.

- People 8,000: never ordered 1,638; subscription 921; complaint 188; form yes 6,202; left list 705 of those; may email 5,497; orders past year 17,918. One day before the 35-day line and otherwise due: 19.
- S1 same choice / sent / sent without permission: none 1,569/8,000/2,503; shop 4,898/8,000/2,503; +app 5,351/8,000/2,503; +email 6,056/7,295/1,798; +desk 6,202/7,122/1,771; all 8,000/5,351/0. shop+email+forms 7,401; shop+forms 6,696.
- S2 gaps/doubles: CRM+email+warehouse match, push / none; +retl match / choose; +cdp instead none / collect, keep, choose; all none / collect, keep, choose, push.
- S3 trail 8,000 / 4,676 / 4,002 / 3,880 / 2,654. Never ordered kept: 3,782 (+1,128). 35-90 days 989. 180+ 902. Tokyo 567.
- S4 audience 2,654, contacted 2,140, held out 514. Quarter 0: 1,332 against 326 orders. Messages/left/stale/breach, extra (20 quarters, twice): calm 54,215/32/0/0 +36.64; nolimit 110,976/128/0/0 +36.59; stale 54,327/32/90/112 +36.61; addonly 55,119/34/675/911 +35.96; only 7,135/2/0/0 +12.17; both 111,340/128/81/283 +36.62. Measured calm -11.8 +/- 76.3.
- S4 limit by dull (1/2/3/4/none): 0.7 23.85/31.18/24.42/23.38/21.57; 0.85 23.85/36.64/35.17/37.79/36.59; 1 23.85/42.82/46.76/59.98/61.59. JS only: standard error of a 20-quarter average about 1.2.
- S5 (from day, 3 messages): welcome (87 people, 690 runs, base 462.74) 3: 10.13, 10: 10.18, 21: 11.98, 35: 9.48, 50: 7.01. Repeat (989, 61, 721.97) 15.56. Win back (902, 67, 399.87) 7.36. Per 1,000 messages 3.61 / 4.6 / 2.64. JS only: standard errors 0.3 to 0.5.
- S6 forty quarters, clear/below zero/average band: 5% 5/13/134.0; 10% 4/11/98.4; 20% 3/12/73.8; 50% 9/4/59.0.

`dull` (each recent message weakens the next) was set to 0.85 after seeing 0.7, 0.8, 0.85, 0.9 and 1. The page says so and shows 0.7 and 1.

## Sources and tiers

Read at source (the parts used): CDP Institute, What is a CDP; Segment docs (identity resolution, audiences, journeys, exit rules, journey steps); Hightouch docs
(sync types and modes, Customer Studio, experiments, syncs) and its reverse ETL article (vendor); Fivetran Activations docs (glossary, syncs, migration FAQ);
Salesforce Data 360 and What is CRM (marketing pages); Google sender guidelines and FAQ; Yahoo sender best practices; Klaviyo Smart Sending; Braze frequency
capping and Global Control Group; GDPR Articles 7 and 21; GOV.UK direct marketing; PDPC Advisory Guidelines on Key Concepts, withdrawal section.
mParticle audience docs: skimmed, nothing quoted.
Read in part: Baek, Chen, Ma, Mitrofanov, working paper (abstract, introduction, main results).
Reported: Zhang, Kumar, Cosguner 2017 (JMR) through an American Marketing Association article.
Not read, no result quoted: Shehu, Sarial-Abi, Ulqinaku (Journal of Retailing, 403); Meta notifications article (403); ICO pages (403); PECR regulation 22;
EDPB guidelines 05/2020; Japan's email law; PDPC DNC guide; Salesforce help pages.

Contested or thin: email frequency (two firms); packaged or warehouse-native (vendor claims only).

## Seams (one line and a link, never retaught)

Entity Resolution; Customer Retention a5, a6, a7, s3; Uplift Modelling; AI Marketing b6; Marketing Analytics a3, a6; PDPA and DNC b2; GDPR b2; RFM Modeling 05;
Experimentation b2; Semantic Layer; Data Warehouse b6; Privacy Engineering.

## Not covered

Setting up a product, prices, inbox placement in technical detail, advertising audiences in depth.
