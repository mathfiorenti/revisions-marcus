/* Prochains DST (devoirs sur table) : les deux prochains, mis à jour tout seuls.
   Le planning est dans la base (fonction lire_planning, protégée par le code famille), jamais dans ce dépôt public.
   Partagé entre l'appli de Marcus et l'espace parents. window.DST.charger(code) puis window.DST.prochains().
   La classe de l'élève est dans le planning (champ « classe ») : l'appli ne la demande pas. */
(function () {
  "use strict";
  const CFG = window.REV_CONFIG || {};
  // Dernier planning reçu, gardé sur l'appareil : affichage immédiat et hors ligne.
  let data = null; try { data = JSON.parse(localStorage.getItem("rev.dst") || "null"); } catch (e) {}
  const ymd = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const parse = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d, 12); };
  const plus = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };

  async function charger(code) {
    if (!code || !navigator.onLine) return data;
    try {
      const r = await fetch(CFG.supabaseUrl + "/rest/v1/rpc/lire_planning", { method: "POST", headers: { "Content-Type": "application/json", apikey: CFG.supabaseKey, Authorization: "Bearer " + CFG.supabaseKey }, body: JSON.stringify({ code }) });
      const d = r.ok ? await r.json() : null;
      if (d && d.semaines) { data = d; try { localStorage.setItem("rev.dst", JSON.stringify(d)); } catch (e) {} }
    } catch (e) {}
    return data;
  }

  // Fin de l'épreuve d'après l'horaire (« 14 h 30 – 16 h 30 ») : après cette heure, le DST quitte la liste. Sans horaire : fin de la journée.
  function finDe(date, heure) {
    const d = parse(date), m = /(\d{1,2}) ?h ?(\d{2})?\s*$/.exec(heure || "");
    d.setHours(m ? +m[1] : 23, m ? +(m[2] || 0) : 59, 0, 0); return d;
  }
  // Les n prochains DST : [{ date, heure, dans, epreuves: [{ code, nom, id, heures }] }] (une date peut réunir deux matières).
  function prochains(n, maintenant) {
    if (!data) return [];
    const now = maintenant || new Date(), auj = parse(ymd(now)), cl = data.classes[data.classe] || { jour: 4, heure: null };
    return data.semaines.map(s => ({ date: plus(s.lundi, cl.jour), heure: cl.heure, epreuves: s.epreuves }))
      .filter(x => finDe(x.date, x.heure) > now).sort((a, b) => a.date.localeCompare(b.date)).slice(0, n || 2)
      .map(x => ({ ...x, dans: Math.round((parse(x.date) - auj) / 864e5), epreuves: x.epreuves.map(([code, heures]) => ({ code, heures, ...(data.matieres[code] || { nom: code, id: null }) })) }));
  }
  function infos() { return data ? { lieu: data.lieu, arrivee: data.arrivee, source: data.source } : {}; }
  window.DST = { charger, prochains, infos };
})();
