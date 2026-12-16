// Each group keeps the published number, its purpose and its official source together.
const directory = [];
function addContacts(group, purpose, source, rows) {
  for (const [name, number] of rows) directory.push({group, purpose, source, name, number});
}
const district = 'https://pakur.nic.in/';
const police = 'https://www.jhpolice.gov.in/hi/pakur';
const scheme = 'https://rojharkhand.esic.gov.in/attachments/newshighlightfile/b24bbe9297f455c1931a868c99684ff2.pdf';
addContacts('Helplines','Pakur district helpline',district+'helpline/',[
  ['Fire brigade · Aag','101'],['Police control','100'],['Ambulance service','102'],['Child helpline · Bachchon ki madad','1098'],['Railway enquiry','139']
]);
addContacts('Helplines','Emergency ambulance',district,[['Ambulance · Medical emergency','108']]);
addContacts('Helplines','All India','https://www.india.gov.in/directory/helpline',[
  ['Emergency response · Police, fire, medical','112'],['LPG gas leak','1906']
]);
addContacts('Helplines','Online financial fraud','https://cybercrime.gov.in/Webform/Crime_NodalGrivanceList.aspx',[['Cyber fraud helpline','1930']]);
addContacts('Helplines','Jharkhand Police · State helpline','https://jhpolice.gov.in/contact-us',[
  ['Mahila helpline · Women’s safety','9771432103'],['Cyber Crime Police Station · State office','0651 2220060']
]);
addContacts('Police','Pakur district police station',district+'services/police-station/',[
  ['Pakur Nagar / Town','06435 222070'],['Mufsil / Muffasil','06435 220401'],['Pakur Mahila Thana','06435 223420'],
  ['Hiranpur','06435 268329'],['Littipara','06435 270050'],['Maheshpur','06434 228088'],['Pakuria','06434 250244']
]);
addContacts('Police','Jharkhand Police · District unit',police,[
  ['Amrapara / Amarapara thana','9470591074'],['SC/ST Police Station','6206073213'],['Anti-Human Trafficking Unit','7091544435'],
  ['Malpahari Police Station','9470591075'],['Malpahari Outpost','9470591072'],['Raddipur Outpost','9661307390'],['Simlong / Shimlong Outpost','9708395231']
]);
addContacts('Hospitals','PM-JAY hospital enquiry · NHA list','https://nha.gov.in/img/resources/PMJAY-Hospital-List.pdf',[
  ['Sadar Hospital · Sonajori','8877140053'],['CHC Hiranpur','8340706327'],['CHC Amrapara','7979950449'],['CHC Littipara','6305036658'],['Urban PHC Pakur','9430318290']
]);
addContacts('Hospitals','PM-JAY listed contact · March 2023',scheme,[
  ['CHC Maheshpur','6295358705'],['CHC Pakuria','9431561660'],['Littipara MESO Welfare Hospital','9534083200'],
  ['Sneha Drishti Eye Hospital','8145666668'],['P K Pathak Memorial Hospital & Diagnostics','9113389378'],['Golden Eye Hospital','9641035572'],
  ['Sonajori Eye Nursing Home','9614642025'],['Global Health Care','9800883318'],['Amrit Health Care','9006608701'],['Vaishnavi Care','9102046444']
]);
addContacts('Hospitals','PM-JAY listed contact · March 2023','https://mcjaipur.esic.gov.in/attachments/sstfile/5fa0e219c563b388d762f59619043866.pdf',[['Pakur Nursing Home & Maternity Centre','9661103004']]);
addContacts('Ambulances','Facility ambulance · Pakur district',district+'services/ambulance/',[
  ['Sadar Hospital ambulance','7070578886'],['CHC Littipara ambulance','9934370263'],['CHC Amrapara ambulance','8809399931'],
  ['CHC Maheshpur ambulance','8294550914'],['CHC Pakuria ambulance','7482088464']
]);
const places=[
  ['tower','Martello Tower','Sidho Kanho Murmu Park ka aitihasik tower, Santhal Hul se juda hai.'],
  ['park','Sidho Kanho Murmu Park','Pakur town ke is park mein Martello Tower aaj bhi khada hai.'],
  ['hill','Dharni Pahar','Zila mukhyalay se lagbhag 20 km door, is pahadi ki choti par Shiv mandir hai.'],
  ['statues','Sidho and Kanho statues','The statues in Sidho Kanho Murmu Park honour the brothers who led the Santhal Hul.'],
  ['kalibari','Rajapara Kalibari','Also known as Nityakali Mandir, this Kali temple stands in Rajapara.'],
  ['jatadhari','Jatadhari Mandir','Jatadhari Mandir is a Shiva temple in Pakur.'],
  ['nimtala','Gwalpara Nimtala Mandir','A spreading tree shades the shrine in Gwalpara.'],
  ['mosque','Gwalpara Mosque','The neighbourhood mosque in Gwalpara is listed on Maps as Gawalpara Mosque.']
];
const parkGallery = district+'gallery/sidho-kanho-murmu-park/';
function mapsPlace(name, id) {
  return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(name+', Pakur, Jharkhand')+'&query_place_id='+id;
}
const placeSources = {
  tower: parkGallery,
  park: parkGallery,
  hill: district,
  statues: parkGallery,
  kalibari: mapsPlace('Nityakali Mandir', 'ChIJxXdbMs5p-jkRscefOQeNsxo'),
  jatadhari: 'https://newswavejharkhand.com/theft-at-pakurs-famous-jatadhari-temple-silver-ornaments-and-cash-from-the-donation-box-stolen/',
  nimtala: mapsPlace('Gwalpara Nimtala', 'ChIJJdTwZlNp-jkRUTNY4YEAwsg'),
  mosque: mapsPlace('Gawalpara Mosque', 'ChIJ5UmSvsxp-jkRymM0LWjwavY')
};
const defaultContent = {
  heading:'Apna Pakur.',
  intro:'Apne mohalle ki dikkat batayein, shikayaton ka haal dekhein aur zaroori numbers ek jagah paayein.',
  places:places.map(([,title,fact])=>({title,fact})), contacts:directory.map(c=>({...c}))
};
