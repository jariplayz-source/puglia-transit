"""Provinces of the Netherlands and Italy for the app: outline (simplified), box, 8 boss sites in the centres of the biggest towns and an Elite Four site.
Data: Natural Earth (public domain)."""
import json, hashlib
from shapely.geometry import shape, Point, mapping
from shapely.ops import unary_union
adm=json.load(open('/tmp/ne/adm1.geojson'));
import geonamescache
TOWNS=[(v['longitude'],v['latitude'],v['name'],v['population']) for v in geonamescache.GeonamesCache(min_city_population=500).get_cities().values() if v['countrycode'] in ('IT','NL')]
places=[(float(c['lng']),float(c['lat']),c['name'],0) for c in json.load(open('/tmp/ne/cities.json')) if c.get('country') in ('IT','NL')]
out=[]
CAP={'Drenthe':'Assen','Flevoland':'Lelystad','Friesland':'Leeuwarden','Gelderland':'Arnhem','Groningen':'Groningen','Limburg':'Maastricht','Noord-Brabant':"'s-Hertogenbosch",'Noord-Holland':'Haarlem','Overijssel':'Zwolle','Utrecht':'Utrecht','Zeeland':'Middelburg','Zuid-Holland':'The Hague',
 'Aosta':'Aosta','Bolzano':'Bolzano','Barletta-Andria-Trani':'Barletta','Monza e della Brianza':'Monza','Forlì-Cesena':'Forlì','Pesaro e Urbino':'Pesaro','Massa-Carrara':'Massa','Verbano-Cusio-Ossola':'Verbania','Carbonia-Iglesias':'Carbonia','Medio Campidano':'Sanluri','Olbia-Tempio':'Olbia','Ogliastra':'Tortolì'}
for f in adm['features']:
    p=f['properties']
    if p['adm0_a3'] not in ('ITA','NLD') or p['type_en']!='Province':continue
    g=shape(f['geometry'])
    name=p['name_it'] if p['adm0_a3']=='ITA' and p.get('name_it') else p['name']
    simp=g.simplify(0.01,preserve_topology=True)
    polys=[simp] if simp.geom_type=='Polygon' else list(simp.geoms)
    polys=[q for q in polys if q.area>0.0005] or [max(polys,key=lambda q:q.area)]
    ring=[[[round(x,3),round(y,3)] for x,y in q.exterior.coords] for q in polys]
    minx,miny,maxx,maxy=g.bounds
    # gym sites: the centres of the 8 biggest towns in the province (GeoNames town points = the main square/town hall),
    # at least 3 km apart so two bosses never sit in the same town; the capital is kept for the Elite 4
    cap=CAP.get(name,name)
    inside=[t for t in TOWNS if minx-0.01<=t[0]<=maxx+0.01 and miny-0.01<=t[1]<=maxy+0.01 and g.contains(Point(t[0],t[1]))]
    inside.sort(key=lambda t:-t[3])
    sites=[];names=[]
    def far_enough(x,y,d=0.045):return all(((x-a)*0.7)**2+(y-b)**2>d*d for a,b in sites)   # ~5 km: a neighbourhood of a town already chosen doesn't count
    capt=[t for t in inside if t[2].lower()==cap.lower()]
    if capt:sites.append((capt[0][0],capt[0][1]));names.append(capt[0][2])
    for d in (0.045,0.025,0.012):   # small provinces (Trieste, Prato): allow towns closer together
        for x,y,n,pop in inside:
            if len(sites)>=9:break
            if n not in names and far_enough(x,y,d) and not any(n.startswith(m+'-') or n.startswith(m+' ') for m in names):sites.append((x,y));names.append(n)
    gyms=[[round(y,4),round(x,4),n] for (x,y),n in list(zip(sites,names))[1:9]]
    e4=[round(sites[0][1],4),round(sites[0][0],4),names[0]]
    out.append({'id':('nl-' if p['adm0_a3']=='NLD' else 'it-')+name.lower().replace(' ','-').replace("'",''),'n':name,'c':p['adm0_a3'][:2].lower() if p['adm0_a3']=='NLD' else 'it','r':p.get('region') or '',
                'b':[round(minx,3),round(miny,3),round(maxx,3),round(maxy,3)],'p':ring,'g':gyms,'e':e4})
out.sort(key=lambda o:(o['c'],o['n']))
s=json.dumps(out,separators=(',',':'),ensure_ascii=False)
open('/home/claude/puglia-transit/provinces.js','w').write('/* Provinces of the Netherlands and Italy (outlines simplified), with gym and Elite Four sites. Natural Earth (public domain); boss towns and names from GeoNames (CC BY 4.0). */\nwindow.PT_PROV='+s+';\n')
print(len(out),len(s)//1024,'KB')
for o in out[:3]+[x for x in out if x['n'] in ('Lecce','Brindisi','Utrecht')]:print(o['n'],o['c'],o['r'],o['e'],[g[2] for g in o['g']])
