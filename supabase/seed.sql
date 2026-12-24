-- Real services taken from the shop card and signboard. No prices, no invented stats.
insert into service_categories (slug,name_en,name_hi,icon,sort_order) values
 ('business-registration','Business Registration & Compliance','व्यापार पंजीयन एवं अनुपालन','briefcase',1),
 ('tax-finance','Taxation & Financial Services','कर एवं वित्तीय सेवाएं','receipt',2),
 ('govt-digital','Government & Digital Services','सरकारी एवं डिजिटल सेवाएं','landmark',3),
 ('import-export','Import & Export Services','आयात-निर्यात सेवाएं','ship',4),
 ('licences-certificates','Licences & Certificates','लाइसेंस एवं प्रमाण-पत्र','badge-check',5),
 ('other','Other Services','अन्य सेवाएं','layers',6)
on conflict do nothing;

with c as (select slug,id from service_categories)
insert into services (category_id,slug,title_en,title_hi,summary_en,icon,sort_order)
select c.id, v.slug, v.t_en, v.t_hi, v.s_en, v.icon, v.ord from (values
 ('business-registration','startup-registration','Startup Registration','स्टार्टअप रजिस्ट्रेशन','Help with registering your startup and getting the paperwork in order.','rocket',1),
 ('business-registration','firm-registration','Firm Registration','फर्म रजिस्ट्रेशन','Partnership and proprietorship firm registration support.','building',2),
 ('business-registration','society-registration','Society Registration','सोसायटी रजिस्ट्रेशन','Registration support for societies and associations.','users',3),
 ('business-registration','private-limited-llp','Private Limited & LLP Registration','प्राइवेट लिमिटेड / एलएलपी','Company and LLP incorporation support.','building-2',4),
 ('business-registration','gst-registration','GST Registration','जीएसटी रजिस्ट्रेशन','GST registration and related documentation help.','file-text',5),
 ('business-registration','trademark-registration','Trademark Registration','ट्रेडमार्क रजिस्ट्रेशन','Protect your brand name and logo with trademark filing support.','shield',6),
 ('business-registration','iso-certificate','ISO Certificate','आईएसओ सर्टिफिकेट','Assistance with ISO certification.','award',7),
 ('business-registration','msme-assistance','MSME-related Assistance','एमएसएमई सहायता','Help with MSME / Udyam related paperwork.','factory',8),
 ('tax-finance','itr-filing','ITR Filing','आईटीआर फाइलिंग','Income tax return filing for individuals and businesses.','calculator',1),
 ('tax-finance','gst-services','GST-related Services','जीएसटी संबंधित सेवाएं','Return filing and GST documentation assistance.','receipt',2),
 ('govt-digital','mp-online','MP Online Services','एमपी ऑनलाइन','Services available through MP Online.','globe',1),
 ('govt-digital','digital-signature','Digital Signature Certificate','डिजिटल सिग्नेचर','DSC for tenders, GST, ITR and other filings. Franchise enquiries welcome.','pen-tool',2),
 ('govt-digital','e-tender','E-Tender','ई-टेंडर','Registration and filing support for e-tenders.','file-signature',3),
 ('govt-digital','pan-card','PAN Card Services','पेन कार्ड','New PAN, correction and related services. Franchise enquiries welcome.','id-card',4),
 ('govt-digital','money-transfer','Money Transfer','मनी ट्रांसफर','Domestic money transfer service.','send',5),
 ('govt-digital','aadhaar-withdrawal','Aadhaar-based Cash Withdrawal','आधार से पैसे निकासी','Cash withdrawal using Aadhaar, as per authorised service availability.','fingerprint',6),
 ('import-export','ad-code','AD Code Registration','एडी कोड','AD Code registration with customs.','anchor',1),
 ('import-export','iec','IEC Registration','आईईसी','Import Export Code registration.','globe-2',2),
 ('import-export','icegate','ICEGATE Registration','आईसीईगेट','ICEGATE portal registration.','door-open',3),
 ('import-export','rcmc','RCMC Registration','आरसीएमसी','Registration Cum Membership Certificate support.','stamp',4),
 ('import-export','apeda-spices','APEDA & Spices Board Assistance','एपेडा / स्पाइसेस बोर्ड','Assistance for APEDA and Spices Board related registrations.','wheat',5),
 ('licences-certificates','fssai','FSSAI Registration (State/Central)','एफएसएसएआई','Food licence and registration, State and Central.','utensils',1),
 ('licences-certificates','medical-licence','Medical Licence Assistance','मेडिकल लाइसेंस','Help with medical licence paperwork.','stethoscope',2),
 ('licences-certificates','clinic-registration','Clinic Registration','क्लिनिक रजिस्ट्रेशन','Clinic registration support.','hospital',3),
 ('licences-certificates','pollution-control','Pollution Control Certificate','प्रदूषण नियंत्रण प्रमाण-पत्र','Pollution control certificate assistance.','leaf',4),
 ('licences-certificates','gumasta','Gumasta (Shop) Licence','गुमास्ता लाइसेंस','Shop and establishment licence.','store',5),
 ('licences-certificates','life-certificate','Life Certificate','लाइफ सर्टिफिकेट','Life certificate for pensioners.','heart-pulse',6),
 ('licences-certificates','income-certificate','Income Certificate','आय प्रमाण-पत्र','Income certificate application support.','file-check',7),
 ('licences-certificates','domicile-certificate','Domicile (Mool Niwasi) Certificate','मूल निवासी प्रमाण-पत्र','Domicile certificate application support.','map-pin',8),
 ('licences-certificates','caste-certificate','Caste Certificate','जाति प्रमाण-पत्र','Caste certificate application support.','file-badge',9),
 ('other','darpan','DARPAN Registration','दर्पण रजिस्ट्रेशन','NITI Aayog DARPAN portal registration.','layout-dashboard',1),
 ('other','esic-epf','ESIC & EPF Registration','ईएसआईसी / ईपीएफ','Employee insurance and provident fund registration.','shield-plus',2),
 ('other','gem-portal','GeM Portal Registration','जेम पोर्टल','Government e-Marketplace seller registration.','shopping-bag',3),
 ('other','kv-fees','K.V. Fees','केवी फीस','Kendriya Vidyalaya fee payment.','graduation-cap',4),
 ('other','pf-withdrawal','PF Withdrawal Assistance','पीएफ विड्रॉल','Help with provident fund withdrawal claims.','piggy-bank',5)
) as v(cat,slug,t_en,t_hi,s_en,icon,ord) join c on c.slug=v.cat
on conflict (slug) do nothing;

insert into site_settings (key,value) values
 ('business', '{"name":"LOTUS ONLINE SERVICES","tagline_en":"Your Digital Services Partner","phone_1":{"name":"Sachin Soni","number":"9977061492"},"phone_2":{"name":"Nitin Soni","number":"7692892101"},"whatsapp":"919977061492","email":"lotusonline11@gmail.com","address":"In front of GDC College, Dadaji Mandir Marg, Padawa, Khandwa, Madhya Pradesh 450001","hours":"","maps_url":"","social":{}}')
on conflict (key) do nothing;

insert into content_categories (slug,name_en,name_hi,kind,sort_order) values
 ('central-schemes','Central Government Schemes','केंद्र सरकार की योजनाएं','scheme',1),
 ('mp-schemes','Madhya Pradesh Schemes','मध्यप्रदेश की योजनाएं','scheme',2),
 ('farmer-schemes','Farmer Schemes','किसान योजनाएं','scheme',3),
 ('women-schemes','Women Welfare Schemes','महिला कल्याण योजनाएं','scheme',4),
 ('student-schemes','Student Welfare Schemes','विद्यार्थी योजनाएं','scheme',5),
 ('business-msme-schemes','Business & MSME Schemes','व्यापार / एमएसएमई योजनाएं','scheme',6),
 ('loan-subsidy','Loan & Subsidy Updates','ऋण एवं सब्सिडी','scheme',7),
 ('mp-jobs','MP Government Jobs','एमपी सरकारी नौकरी','vacancy',1),
 ('central-jobs','Central Government Jobs','केंद्र सरकार की नौकरी','vacancy',2)
on conflict do nothing;
