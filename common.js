const db = SUPABASE_URL ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
const $ = id => document.getElementById(id);

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}
function picture(url) {
  const e = el(url ? "img" : "div", url ? "" : "ph");
  if (url) { e.loading = "lazy"; e.decoding = "async"; e.src = url; e.alt = ""; }
  return e;
}
function personCard(p) {
  const card = el("button", "card person");
  const frame = el("span", "frame");
  frame.append(picture(p.photo_url));
  card.append(frame, el("span", "name", p.name), el("span", "nick", p.nick));
  return card;
}
async function signIn() {
  const { data: { session } } = await db.auth.getSession();
  if (session) return session;
  const { data, error } = await db.auth.signInAnonymously();
  if (error) throw error;
  return data.session;
}
async function q(request) {
  const { data, error } = await request;
  if (error) throw error;
  return data;
}
const getNominations = () => q(db.from("nominations")
  .select("id,title,description,image_url,is_king,nominees(id,person_id,people(name,nick,photo_url,position,in_members))").order("position").order("id"))
  .then(list => {
    list.forEach(n => n.nominees.sort((a, b) => byPosition(a.people, b.people) || a.person_id - b.person_id));
    return list;
  });
const byPosition = (a, b) => (a.position ?? 1e9) - (b.position ?? 1e9);
function setVignette(value) {
  document.documentElement.style.setProperty("--vig", value / 100);
}
