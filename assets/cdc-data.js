/* Constructed people, tools and consent records. */
window.CDC_DATA = {
 "people": [
  {
   "name": "Mara Ellis",
   "place": "London",
   "gap": 71,
   "form": true,
   "unsub": false,
   "sub": true,
   "complaint": false,
   "rec": {
    "shop": "mara.ellis@example.com, last order 71 days ago",
    "app": "phone ending 0142, active monthly tea subscription",
    "email": "mara.ellis@example.com, on the list",
    "desk": "no ticket",
    "forms": "said yes to news and offers"
   }
  },
  {
   "name": "Kenji Mori",
   "place": "Tokyo",
   "gap": 140,
   "form": true,
   "unsub": false,
   "sub": false,
   "complaint": true,
   "rec": {
    "shop": "kenji@example.com, last order 140 days ago",
    "app": "no account found",
    "email": "kenji@example.com, on the list",
    "desk": "K. Mori, open ticket: teapot arrived broken",
    "forms": "said yes to news and offers"
   }
  },
  {
   "name": "Priya Nair",
   "place": "Rest of UK",
   "gap": 48,
   "form": true,
   "unsub": true,
   "sub": false,
   "complaint": false,
   "rec": {
    "shop": "priya.nair@example.com, last order 48 days ago",
    "app": "no account found",
    "email": "p.nair@example.com, left the list 12 days ago",
    "desk": "no ticket",
    "forms": "said yes to news and offers"
   }
  },
  {
   "name": "Yui Sato",
   "place": "Rest of Japan",
   "gap": 52,
   "form": true,
   "unsub": false,
   "sub": false,
   "complaint": false,
   "rec": {
    "shop": "yui.sato@example.com, last order 52 days ago",
    "app": "phone ending 0177, no subscription",
    "email": "yui.sato@example.com, on the list",
    "desk": "no ticket",
    "forms": "said yes to news and offers"
   }
  },
  {
   "name": "Dana Webb",
   "place": "London",
   "gap": 160,
   "form": false,
   "unsub": false,
   "sub": false,
   "complaint": false,
   "rec": {
    "shop": "dana.webb@example.com, last order 160 days ago",
    "app": "no account found",
    "email": "address loaded from the shop, no status",
    "desk": "no ticket",
    "forms": "left the box for news empty"
   }
  }
 ],
 "tools": {
  "jobs": [
   {
    "key": "collect",
    "name": "Collect data from the other systems"
   },
   {
    "key": "match",
    "name": "Decide which records are one person"
   },
   {
    "key": "keep",
    "name": "Keep one lasting profile per person"
   },
   {
    "key": "choose",
    "name": "Choose people by rules"
   },
   {
    "key": "push",
    "name": "Send the list to other tools"
   },
   {
    "key": "deliver",
    "name": "Deliver the message"
   },
   {
    "key": "work",
    "name": "Give staff a screen for calls and tickets"
   }
  ],
  "list": [
   {
    "key": "crm",
    "name": "CRM",
    "does": [
     "work"
    ]
   },
   {
    "key": "email",
    "name": "Email tool",
    "does": [
     "choose",
     "deliver"
    ]
   },
   {
    "key": "warehouse",
    "name": "Data warehouse",
    "does": [
     "collect",
     "keep"
    ]
   },
   {
    "key": "retl",
    "name": "Reverse ETL tool",
    "does": [
     "choose",
     "push"
    ]
   },
   {
    "key": "cdp",
    "name": "Packaged CDP",
    "does": [
     "collect",
     "match",
     "keep",
     "choose",
     "push"
    ]
   }
  ]
 },
 "consent": {
  "today": 60,
  "messages": [
   {
    "name": "Newsletter by email",
    "purpose": "news",
    "channel": "email"
   },
   {
    "name": "Offer by email",
    "purpose": "offers",
    "channel": "email"
   },
   {
    "name": "Offer by app message",
    "purpose": "offers",
    "channel": "app"
   },
   {
    "name": "Your parcel is late, by email",
    "purpose": "service",
    "channel": "email"
   }
  ],
  "people": [
   {
    "name": "Yui Sato",
    "events": [
     {
      "day": 3,
      "type": "yes",
      "purpose": "news",
      "channel": "email"
     },
     {
      "day": 3,
      "type": "yes",
      "purpose": "offers",
      "channel": "email"
     }
    ]
   },
   {
    "name": "Priya Nair",
    "events": [
     {
      "day": 1,
      "type": "yes",
      "purpose": "news",
      "channel": "email"
     },
     {
      "day": 1,
      "type": "yes",
      "purpose": "offers",
      "channel": "email"
     },
     {
      "day": 48,
      "type": "stop",
      "purpose": "all",
      "channel": "email"
     }
    ]
   },
   {
    "name": "Mara Ellis",
    "events": [
     {
      "day": 5,
      "type": "yes",
      "purpose": "news",
      "channel": "email"
     },
     {
      "day": 5,
      "type": "yes",
      "purpose": "offers",
      "channel": "app"
     },
     {
      "day": 57,
      "type": "stop",
      "purpose": "offers",
      "channel": "all"
     }
    ]
   },
   {
    "name": "Dana Webb",
    "events": []
   }
  ]
 }
};
