

import React, { useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'
import {
  LayoutDashboard, Users, Wallet, CalendarDays, Settings, Menu, Bell,
  PlusCircle, TrendingUp, CircleDollarSign, ArrowUpRight, ShieldCheck,
  ArrowLeft, Save, UserPlus, X, CheckCircle, Clock, Trash2, LogOut
} from 'lucide-react'

const GROUPS_KEY = 'tontine-plus-groups-v1'
const PAYMENTS_KEY = 'tontine-plus-contributions-v1'
const SETTINGS_KEY = 'tontine-plus-settings-v1'

const inputStyle = {
  width: '100%', boxSizing: 'border-box', padding: 12, margin: '6px 0 14px',
  border: '1px solid #ccd7d0', borderRadius: 8, fontSize: 16
}

function AuthGate() {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState('signup')
  const [name, setName] = useState('Romain OUOBA')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [users, setUsers] = useState([])

  useEffect(() => {
    let alive = true
    supabase.auth.getSession().then(({ data, error }) => {
      if (!alive) return
      if (error) setMessage(error.message)
      setSession(data?.session || null)
      setLoading(false)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
      setProfile(null)
    })
    return () => {
      alive = false
      data.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    let alive = true
    async function getProfile() {
      if (!session?.user) {
        setProfile(null)
        return
      }
      const { data, error } = await supabase
        .from('profiles')
        .select('id,email,full_name,role,created_at')
        .eq('id', session.user.id)
        .maybeSingle()
      if (!alive) return
      if (error) setMessage('Impossible de lire le profil : ' + error.message)
      else setProfile(data)
    }
    getProfile()
    return () => { alive = false }
  }, [session])

  useEffect(() => {
    let alive = true
    async function getUsers() {
      if (profile?.role !== 'super_admin') {
        setUsers([])
        return
      }
      const { data, error } = await supabase
        .from('profiles')
        .select('id,email,full_name,role,created_at')
        .order('created_at', { ascending: true })
      if (!alive) return
      if (error) setMessage('Lecture des comptes impossible : ' + error.message)
      else setUsers(data || [])
    }
    getUsers()
    return () => { alive = false }
  }, [profile])

  async function submit(e) {
    e.preventDefault()
    setMessage('')
    if (password.length < 8) {
      setMessage('Le mot de passe doit contenir au moins 8 caractères.')
      return
    }
    if (mode === 'signup' && !name.trim()) {
      setMessage('Saisis ton nom complet.')
      return
    }
    setBusy(true)
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: name.trim() } }
        })
        if (error) throw error
        if (data.session) {
          setMessage('Inscription réussie. Ton compte est connecté.')
        } else {
          setMessage('Inscription enregistrée. Vérifie ton e-mail pour confirmer ton adresse, puis connecte-toi.')
          setMode('login')
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(), password
        })
        if (error) throw error
      }
    } catch (err) {
      setMessage(err.message || 'Une erreur est survenue.')
    } finally {
      setBusy(false)
    }
  }

  async function logout() {
    await supabase.auth.signOut()
    setProfile(null)
    setUsers([])
  }

  if (loading) return <div style={{ padding: 30 }}>Chargement de TONTINE PLUS…</div>

  if (!session) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 18, background: '#f3f7f4' }}>
        <form onSubmit={submit} style={{ width: '100%', maxWidth: 430, padding: 26, background: 'white', borderRadius: 16, boxShadow: '0 8px 30px #1232', boxSizing: 'border-box' }}>
          <h1 style={{ color: '#124b36' }}>TONTINE <span style={{ color: '#d9a52b' }}>PLUS</span></h1>
          <h2>{mode === 'signup' ? 'Créer le premier compte' : 'Connexion'}</h2>
          <p style={{ color: '#66736c' }}>
            {mode === 'signup'
              ? 'Le premier compte inscrit recevra automatiquement le rôle super-administrateur.'
              : 'Connecte-toi à ton espace TONTINE PLUS.'}
          </p>
          {mode === 'signup' && <>
            <label>Nom complet</label>
            <input required style={inputStyle} value={name} onChange={e => setName(e.target.value)} autoComplete="name" />
          </>}
          <label>Adresse e-mail</label>
          <input required type="email" style={inputStyle} value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" />
          <label>Mot de passe (8 caractères minimum)</label>
          <input required type="password" minLength={8} style={inputStyle} value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />
          {message && <p role="status" style={{ padding: 12, background: '#edf6ef', borderRadius: 8, overflowWrap: 'anywhere' }}>{message}</p>}
          <button disabled={busy} type="submit" style={{ width: '100%', padding: 13, background: '#14543d', color: 'white', border: 0, borderRadius: 8, fontWeight: 700 }}>
            {busy ? 'Patiente…' : mode === 'signup' ? 'Créer mon compte' : 'Se connecter'}
          </button>
          <button type="button" onClick={() => { setMode(mode === 'signup' ? 'login' : 'signup'); setMessage('') }} style={{ width: '100%', marginTop: 12, padding: 12, background: 'white', color: '#14543d', border: '1px solid #14543d', borderRadius: 8 }}>
            {mode === 'signup' ? 'J’ai déjà un compte' : 'Créer un compte'}
          </button>
        </form>
      </div>
    )
  }

  if (!profile) return <div style={{ padding: 25 }}>Compte connecté. Chargement du profil… {message}</div>

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', padding: 13, background: '#124b36', color: 'white' }}>
        <strong>{profile.full_name || session.user.email} — {profile.role === 'super_admin' ? 'Super-administrateur' : 'Utilisateur'}</strong>
        <button onClick={logout}><LogOut size={16} /> Déconnexion</button>
      </div>
      {profile.role === 'super_admin' && (
        <section style={{ padding: 18, background: '#f3f7f4' }}>
          <h2>Administration TONTINE PLUS</h2>
          <p>Comptes inscrits : <strong>{users.length}</strong></p>
          {users.map(u => <article key={u.id} style={{ padding: 12, marginBottom: 8, background: 'white', borderRadius: 8 }}>
            <strong>{u.full_name || 'Sans nom'}</strong>
            <p>{u.email || '—'}</p>
            <small>Rôle : {u.role}</small>
          </article>)}
        </section>
      )}
      <TontineApp />
    </>
  )
}

function TontineApp() {
  const [page, setPage] = useState('Tableau de bord')
  const [menuOpen, setMenuOpen] = useState(false)
  const [groups, setGroups] = useState([])
  const [payments, setPayments] = useState([])
  const [message, setMessage] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [expanded, setExpanded] = useState(null)
  const [memberName, setMemberName] = useState('')
  const [settings, setSettings] = useState({ managerName: '', phone: '', country: 'Burkina Faso', currency: 'FCFA', language: 'Français', reminders: true })
  const [groupForm, setGroupForm] = useState({ name: '', type: 'rotative', amount: '', frequency: 'Mensuelle', members: '', startDate: '', objective: '' })
  const [paymentForm, setPaymentForm] = useState({ groupId: '', member: '', amount: '', date: new Date().toISOString().slice(0, 10), status: 'Déclarée', note: '' })

  useEffect(() => {
    try { setGroups(JSON.parse(localStorage.getItem(GROUPS_KEY) || '[]').map(g => ({ ...g, memberList: g.memberList || [] }))) } catch { setGroups([]) }
    try { setPayments(JSON.parse(localStorage.getItem(PAYMENTS_KEY) || '[]')) } catch { setPayments([]) }
    try { const s = JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null'); if (s) setSettings(v => ({ ...v, ...s })) } catch {}
  }, [])

  function saveGroups(next) {
    try { localStorage.setItem(GROUPS_KEY, JSON.stringify(next)); setGroups(next); return true }
    catch { setMessage('Impossible d’enregistrer les tontines sur cet appareil.'); return false }
  }
  function savePayments(next) {
    try { localStorage.setItem(PAYMENTS_KEY, JSON.stringify(next)); setPayments(next); return true }
    catch { setMessage('Impossible d’enregistrer les cotisations.'); return false }
  }
  function saveSettings(e) {
    e.preventDefault()
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); setMessage('Paramètres enregistrés sur cet appareil.') }
    catch { setMessage('Impossible d’enregistrer les paramètres.') }
  }
  function createGroup(e) {
    e.preventDefault()
    if (!groupForm.name.trim() || Number(groupForm.amount) <= 0 || Number(groupForm.members) < 2 || Number(groupForm.members) > 500 || !groupForm.startDate || (groupForm.type === 'collective' && !groupForm.objective.trim())) {
      setMessage('Vérifie les champs obligatoires.'); return
    }
    const next = [{ ...groupForm, id: Date.now(), amount: Number(groupForm.amount), members: Number(groupForm.members), memberList: [] }, ...groups]
    if (saveGroups(next)) {
      setGroupForm({ name: '', type: 'rotative', amount: '', frequency: 'Mensuelle', members: '', startDate: '', objective: '' })
      setShowForm(false); setMessage('Tontine enregistrée avec succès.')
    }
  }
  function addMember(id) {
    const n = memberName.trim()
    const g = groups.find(x => x.id === id)
    if (!g || !n) return
    const list = g.memberList || []
    if (list.some(x => x.toLowerCase() === n.toLowerCase())) { setMessage('Ce membre est déjà inscrit.'); return }
    if (list.length >= Number(g.members)) { setMessage('Le nombre maximum de membres est atteint.'); return }
    if (saveGroups(groups.map(x => x.id === id ? { ...x, memberList: [...list, n] } : x))) { setMemberName(''); setMessage('Membre ajouté.') }
  }
  function removeMember(id, n) {
    saveGroups(groups.map(g => g.id === id ? { ...g, memberList: g.memberList.filter(x => x !== n) } : g))
  }
  function addPayment(e) {
    e.preventDefault()
    const g = groups.find(x => String(x.id) === String(paymentForm.groupId))
    if (!g || !paymentForm.member || Number(paymentForm.amount) <= 0 || !paymentForm.date) { setMessage('Remplis tous les champs obligatoires.'); return }
    if (savePayments([{ ...paymentForm, id: Date.now(), groupId: g.id, groupName: g.name, amount: Number(paymentForm.amount), note: paymentForm.note.trim() }, ...payments])) {
      setPaymentForm({ groupId: '', member: '', amount: '', date: new Date().toISOString().slice(0, 10), status: 'Déclarée', note: '' })
      setMessage('Cotisation enregistrée.')
    }
  }
  function updatePayment(id, status) { savePayments(payments.map(p => p.id === id ? { ...p, status } : p)) }
  function deletePayment(id) {
    if (window.confirm('Supprimer cette cotisation ?')) savePayments(payments.filter(p => p.id !== id))
  }
  const money = n => Number(n || 0).toLocaleString('fr-FR') + ' FCFA'
  const declared = payments.reduce((s, p) => s + Number(p.amount || 0), 0)
  const confirmed = payments.filter(p => p.status === 'Confirmée').reduce((s, p) => s + Number(p.amount || 0), 0)
  const pending = payments.filter(p => p.status === 'Déclarée').length

  const calendar = useMemo(() => {
    const today = new Date(); today.setHours(0, 0, 0, 0)
    const events = []
    groups.forEach(g => {
      if (!g.startDate) return
      const [y, m, d] = g.startDate.split('-').map(Number)
      let date = new Date(y, m - 1, d)
      const advance = value => {
        const next = new Date(value)
        if (g.frequency === 'Hebdomadaire') next.setDate(next.getDate() + 7)
        else if (g.frequency === 'Bihebdomadaire') next.setDate(next.getDate() + 14)
        else if (g.frequency === 'Trimestrielle') next.setMonth(next.getMonth() + 3)
        else next.setMonth(next.getMonth() + 1)
        return next
      }
      let guard = 0
      while (date < today && guard++ < 240) date = advance(date)
      for (let i = 0; i < 12; i++) { events.push({ id: g.id + '-' + i, name: g.name, date: new Date(date), frequency: g.frequency, amount: g.amount }); date = advance(date) }
    })
    return events.sort((a, b) => a.date - b.date)
  }, [groups])

  const nav = [
    { name: 'Tableau de bord', icon: LayoutDashboard }, { name: 'Mes tontines', icon: Users },
    { name: 'Cotisations', icon: Wallet }, { name: 'Calendrier', icon: CalendarDays }, { name: 'Paramètres', icon: Settings }
  ]
  const go = name => { setPage(name); setShowForm(false); setMenuOpen(false); setMessage('') }
  const title = <><strong>{page}</strong><small>Bienvenue sur TONTINE PLUS</small></>

  return (
    <div className="app">
      <aside className={menuOpen ? 'sidebar open' : 'sidebar'}>
        <div className="logo">TONTINE <span>PLUS</span></div>
        <p className="side-label">MENU PRINCIPAL</p>
        {nav.map(item => { const Icon = item.icon; return <button key={item.name} className={page === item.name ? 'nav-item active' : 'nav-item'} onClick={() => go(item.name)}><Icon size={19} /> {item.name}</button> })}
        <div className="sidebar-bottom"><ShieldCheck size={20} /><div><strong>Version de démonstration</strong><small>Données sur cet appareil</small></div></div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)}><Menu /></button>
          <div>{title}</div>
          <button className="notification"><Bell /></button>
        </header>
        <section className="content">
          {message && <div className="notice">{message}</div>}

          {page === 'Tableau de bord' && <>
            <div className="welcome"><div><span className="eyebrow">VOTRE ESPACE DE GESTION</span><h1>Bonjour et bienvenue !</h1><p>Organisez votre épargne collective en toute simplicité.</p></div><button className="primary-button" onClick={() => { setPage('Mes tontines'); setShowForm(true) }}><PlusCircle size={18} /> Nouvelle tontine</button></div>
            <div className="stats">
              <div className="stat-card"><Users /><span>Mes groupes</span><strong>{groups.length}</strong><small>Groupes enregistrés sur cet appareil</small></div>
              <div className="stat-card"><CircleDollarSign /><span>Cotisations déclarées</span><strong>{money(declared)}</strong><small>{pending} en attente de confirmation</small></div>
              <div className="stat-card"><TrendingUp /><span>Cotisations confirmées</span><strong>{money(confirmed)}</strong><small>Montants marqués comme reçus</small></div>
              <div className="stat-card"><CalendarDays /><span>Prochaines échéances</span><strong>{calendar.length}</strong><small>Échéances prévisionnelles</small></div>
            </div>
            <div className="section-heading"><h2>Choisissez votre tontine</h2><p>Commencez par le type d'épargne qui vous convient.</p></div>
            <div className="tontine-cards">
              <article className="tontine-card"><div className="card-icon">🔄</div><h3>Tontine rotative</h3><p>Chaque membre cotise et reçoit la cagnotte à son tour.</p><button onClick={() => { setGroupForm(v => ({ ...v, type: 'rotative' })); setPage('Mes tontines'); setShowForm(true) }}>Créer <ArrowUpRight size={17} /></button></article>
              <article className="tontine-card"><div className="card-icon">🎯</div><h3>Épargne collective</h3><p>Les membres épargnent ensemble pour un objectif commun.</p><button onClick={() => { setGroupForm(v => ({ ...v, type: 'collective' })); setPage('Mes tontines'); setShowForm(true) }}>Créer <ArrowUpRight size={17} /></button></article>
            </div>
            <div className="notice"><ShieldCheck /><div><strong>Transparence et confiance</strong><p>Les cotisations déclarées ne sont pas considérées comme reçues tant qu'elles ne sont pas confirmées. Aucun paiement réel n'est effectué.</p></div></div>
          </>}

          {page === 'Mes tontines' && <>
            <div className="welcome"><div><span className="eyebrow">VOS GROUPES</span><h1>Mes tontines</h1><p>Créez et consultez vos groupes d'épargne.</p></div>{!showForm && <button className="primary-button" onClick={() => setShowForm(true)}><PlusCircle size={18} /> Nouvelle tontine</button>}</div>
            {showForm && <div className="form-panel">
              <button className="back-button" type="button" onClick={() => setShowForm(false)}><ArrowLeft size={17} /> Retour</button>
              <h2>Créer une tontine</h2>
              <form onSubmit={createGroup}>
                <label>Type de tontine</label>
                <select style={inputStyle} value={groupForm.type} onChange={e => setGroupForm({ ...groupForm, type: e.target.value })}><option value="rotative">Rotative</option><option value="collective">Collective</option></select>
                <label>Nom de la tontine *</label><input required style={inputStyle} maxLength="60" value={groupForm.name} onChange={e => setGroupForm({ ...groupForm, name: e.target.value })} />
                <label>Cotisation par membre (FCFA) *</label><input required type="number" min="1" style={inputStyle} value={groupForm.amount} onChange={e => setGroupForm({ ...groupForm, amount: e.target.value })} />
                <label>Fréquence *</label><select style={inputStyle} value={groupForm.frequency} onChange={e => setGroupForm({ ...groupForm, frequency: e.target.value })}><option>Hebdomadaire</option><option>Bihebdomadaire</option><option>Mensuelle</option><option>Trimestrielle</option></select>
                <label>Nombre de membres prévu *</label><input required type="number" min="2" max="500" style={inputStyle} value={groupForm.members} onChange={e => setGroupForm({ ...groupForm, members: e.target.value })} />
                <label>Date de début prévue *</label><input required type="date" style={inputStyle} value={groupForm.startDate} onChange={e => setGroupForm({ ...groupForm, startDate: e.target.value })} />
                {groupForm.type === 'collective' && <><label>Objectif commun *</label><textarea required rows="3" style={inputStyle} value={groupForm.objective} onChange={e => setGroupForm({ ...groupForm, objective: e.target.value })} /></>}
                <button className="primary-button submit-button" type="submit"><Save size={18} /> Enregistrer la tontine</button>
              </form>
            </div>}
            {!showForm && (groups.length === 0 ? <div className="empty-state"><div className="card-icon">📋</div><h2>Aucune tontine pour le moment</h2><p>Créez votre premier groupe pour commencer.</p><button className="primary-button" onClick={() => setShowForm(true)}>Créer ma première tontine</button></div> :
              <div className="group-list">{groups.map(g => <article className="tontine-card" key={g.id}><div className="card-icon">{g.type === 'rotative' ? '🔄' : '🎯'}</div><h3>{g.name}</h3><p>{g.type === 'rotative' ? 'Tontine rotative' : 'Épargne collective'} · {g.frequency}</p><p><strong>{money(g.amount)}</strong> par membre · {(g.memberList || []).length}/{g.members} inscrits</p><p>Début prévu : {g.startDate}</p>{g.objective && <p>Objectif : {g.objective}</p>}<button className="primary-button" onClick={() => setExpanded(expanded === g.id ? null : g.id)}><Users size={17} /> Gérer les membres</button>
                {expanded === g.id && <div style={{ marginTop: 15 }}><p>{g.memberList.length} membre(s) inscrit(s) sur {g.members} prévus.</p><form onSubmit={e => { e.preventDefault(); addMember(g.id) }}><label>Nom du nouveau membre</label><input style={inputStyle} value={memberName} onChange={e => setMemberName(e.target.value)} /><button className="primary-button" type="submit"><UserPlus size={17} /> Ajouter</button></form><ul>{g.memberList.map(n => <li key={n}>{n} <button onClick={() => removeMember(g.id, n)}><X size={15} /></button></li>)}</ul></div>}</article>)}</div>)}
          </>}

          {page === 'Cotisations' && <>
            <div className="welcome"><div><span className="eyebrow">SUIVI FINANCIER</span><h1>Cotisations</h1><p>Enregistrez et suivez les contributions des membres.</p></div></div>
            <div className="stats"><div className="stat-card"><CircleDollarSign /><span>Total déclaré</span><strong>{money(declared)}</strong></div><div className="stat-card"><CheckCircle /><span>Total confirmé</span><strong>{money(confirmed)}</strong></div><div className="stat-card"><Clock /><span>En attente</span><strong>{pending}</strong></div></div>
            <div className="form-panel"><h2>Enregistrer une cotisation</h2>
              {groups.length === 0 ? <p>Créez d'abord une tontine et ajoutez des membres.</p> : <form onSubmit={addPayment}>
                <label>Tontine *</label><select required style={inputStyle} value={paymentForm.groupId} onChange={e => setPaymentForm({ ...paymentForm, groupId: e.target.value, member: '' })}><option value="">Choisir une tontine</option>{groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
                <label>Membre *</label><select required style={inputStyle} value={paymentForm.member} onChange={e => setPaymentForm({ ...paymentForm, member: e.target.value })}><option value="">Choisir un membre</option>{(groups.find(g => String(g.id) === String(paymentForm.groupId))?.memberList || []).map(n => <option key={n}>{n}</option>)}</select>
                <label>Montant déclaré (FCFA) *</label><input required type="number" min="1" style={inputStyle} value={paymentForm.amount} onChange={e => setPaymentForm({ ...paymentForm, amount: e.target.value })} />
                <label>Date *</label><input required type="date" style={inputStyle} value={paymentForm.date} onChange={e => setPaymentForm({ ...paymentForm, date: e.target.value })} />
                <label>Statut *</label><select style={inputStyle} value={paymentForm.status} onChange={e => setPaymentForm({ ...paymentForm, status: e.target.value })}><option>Déclarée</option><option>Confirmée</option></select>
                <label>Note ou référence</label><input style={inputStyle} value={paymentForm.note} onChange={e => setPaymentForm({ ...paymentForm, note: e.target.value })} />
                <button className="primary-button submit-button" type="submit"><Save size={18} /> Enregistrer la cotisation</button>
              </form>}
            </div>
            <div className="section-heading"><h2>Historique des cotisations</h2></div>
            {payments.length === 0 ? <div className="empty-state"><h2>Aucune cotisation enregistrée</h2></div> : <div className="group-list">{payments.map(p => <article className="tontine-card" key={p.id}><h3>{p.member}</h3><p>{p.groupName}</p><p><strong>{money(p.amount)}</strong></p><p>Date : {p.date}</p><p>Statut : <strong>{p.status}</strong></p>{p.status === 'Déclarée' ? <button className="primary-button" onClick={() => updatePayment(p.id, 'Confirmée')}><CheckCircle size={17} /> Confirmer la réception</button> : <button onClick={() => updatePayment(p.id, 'Déclarée')}><Clock size={17} /> Remettre en attente</button>}<button onClick={() => deletePayment(p.id)}><Trash2 size={17} /> Supprimer</button></article>)}</div>}
          </>}

          {page === 'Calendrier' && <>
            <div className="welcome"><div><span className="eyebrow">ORGANISATION DES ÉCHÉANCES</span><h1>Calendrier des tontines</h1><p>Consultez les prochaines dates de cotisation.</p></div></div>
            <div className="notice"><CalendarDays /><div><strong>Programme de cotisations</strong><p>Dates prévisionnelles calculées selon la fréquence de chaque tontine.</p></div></div>
            {calendar.length === 0 ? <div className="empty-state"><h2>Aucune échéance disponible</h2></div> : <div className="group-list">{calendar.map(ev => <article className="tontine-card" key={ev.id}><div className="card-icon">📅</div><h3>{ev.name}</h3><p><strong>{ev.date.toLocaleDateString('fr-FR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}</strong></p><p>Fréquence : {ev.frequency}</p><p>Cotisation par membre : <strong>{money(ev.amount)}</strong></p></article>)}</div>}
          </>}

          {page === 'Paramètres' && <>
            <div className="welcome"><div><span className="eyebrow">CONFIGURATION</span><h1>Paramètres</h1><p>Personnalisez votre espace TONTINE PLUS.</p></div></div>
            <div className="form-panel"><h2>Informations du responsable</h2><form onSubmit={saveSettings}>
              <label>Nom du responsable</label><input style={inputStyle} value={settings.managerName} onChange={e => setSettings({ ...settings, managerName: e.target.value })} />
              <label>Numéro de téléphone</label><input style={inputStyle} value={settings.phone} onChange={e => setSettings({ ...settings, phone: e.target.value })} />
              <label>Pays</label><select style={inputStyle} value={settings.country} onChange={e => setSettings({ ...settings, country: e.target.value })}>{['Burkina Faso',"Côte d'Ivoire",'Mali','Niger','Bénin','Togo','Sénégal','Ghana','Autre'].map(x => <option key={x}>{x}</option>)}</select>
              <label>Devise</label><select style={inputStyle} value={settings.currency} onChange={e => setSettings({ ...settings, currency: e.target.value })}>{['FCFA','GHS','NGN','USD','EUR'].map(x => <option key={x}>{x}</option>)}</select>
              <label>Langue</label><select style={inputStyle} value={settings.language} onChange={e => setSettings({ ...settings, language: e.target.value })}><option>Français</option><option>English</option></select>
              <label><input type="checkbox" checked={settings.reminders} onChange={e => setSettings({ ...settings, reminders: e.target.checked })} /> Préférence de rappels</label>
              <p className="form-footnote">Les notifications automatiques ne sont pas encore activées.</p>
              <button className="primary-button submit-button" type="submit"><Save size={18} /> Enregistrer les paramètres</button>
            </form></div>
            <div className="notice"><ShieldCheck /><div><strong>Stockage local</strong><p>Les tontines et cotisations sont conservées sur cet appareil. La synchronisation entre utilisateurs sera développée séparément.</p></div></div>
          </>}
        </section>
      </main>
    </div>
  )
}

export default function App() {
  return <AuthGate />
}
