// Client settings. Use a separate storageKey for each business on the same domain.
window.supplier = {
  name: 'Yard Supply Co.',
  location: 'Accra, Ghana',
  whatsapp: '', // Public business number in international digits, e.g. 233 followed by the national number without the leading zero.
  storageKey: 'yard-supply-quote-v1',
  deliveryAreas: ['Accra Central', 'Madina', 'Adenta', 'East Legon', 'Tema'],
  pickup: 'Ask the trade desk to confirm the collection point and opening hours.',
  categories: [
    { id: 'cement', title: 'Cement & masonry', image: 'cement', detail: 'Bagged cement and blocks' },
    { id: 'tiles', title: 'Tiles & finishes', image: 'tiles', detail: 'Floor and wall finishes' },
    { id: 'paint', title: 'Paint & coatings', image: 'paint', detail: 'Interior paint and primers' },
    { id: 'plumbing', title: 'Pipes & fittings', image: 'plumbing', detail: 'PVC lengths and connectors' },
    { id: 'steel', title: 'Steel & reinforcement', image: 'steel', detail: 'Rod stock and binding wire' }
  ],
  // Give each item a permanent unique ID. Quantities refer to the unit, e.g. bags or boxes.
  products: [
    {id:'CM-101', group:'cement', name:'General-purpose cement', spec:'50 kg bag', unit:'bag'},
    {id:'CM-102', group:'cement', name:'Hollow concrete block', spec:'150 mm nominal width', unit:'block'},
    {id:'TL-201', group:'tiles', name:'Matt porcelain floor tile', spec:'600 × 600 mm · stone finish', unit:'box'},
    {id:'TL-202', group:'tiles', name:'Gloss ceramic wall tile', spec:'300 × 600 mm · ivory', unit:'box'},
    {id:'PT-301', group:'paint', name:'Interior emulsion', spec:'20 L · soft white', unit:'bucket'},
    {id:'PT-302', group:'paint', name:'Wall primer', spec:'5 L · water-based', unit:'tin'},
    {id:'PL-401', group:'plumbing', name:'PVC waste pipe', spec:'50 mm × 3 m', unit:'length'},
    {id:'PL-402', group:'plumbing', name:'PVC elbow fitting', spec:'50 mm · 90 degree bend', unit:'piece'},
    {id:'ST-501', group:'steel', name:'Ribbed steel rod', spec:'12 mm × 12 m', unit:'rod'},
    {id:'ST-502', group:'steel', name:'Binding wire', spec:'5 kg coil', unit:'coil'}
  ]
};
