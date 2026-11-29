/* @ds-bundle: {"format":4,"namespace":"WarbaDesignSystem_e413fa","components":[{"name":"Button","sourcePath":"components/actions/Button.jsx"},{"name":"IconButton","sourcePath":"components/actions/IconButton.jsx"},{"name":"Logo","sourcePath":"components/brand/Logo.jsx"},{"name":"Avatar","sourcePath":"components/display/Avatar.jsx"},{"name":"Badge","sourcePath":"components/display/Badge.jsx"},{"name":"Card","sourcePath":"components/display/Card.jsx"},{"name":"Divider","sourcePath":"components/display/Divider.jsx"},{"name":"EmptyState","sourcePath":"components/display/EmptyState.jsx"},{"name":"Pagination","sourcePath":"components/display/Pagination.jsx"},{"name":"StatCard","sourcePath":"components/display/StatCard.jsx"},{"name":"Table","sourcePath":"components/display/Table.jsx"},{"name":"Tag","sourcePath":"components/display/Tag.jsx"},{"name":"Alert","sourcePath":"components/feedback/Alert.jsx"},{"name":"Modal","sourcePath":"components/feedback/Modal.jsx"},{"name":"ProgressBar","sourcePath":"components/feedback/ProgressBar.jsx"},{"name":"Spinner","sourcePath":"components/feedback/Spinner.jsx"},{"name":"Toast","sourcePath":"components/feedback/Toast.jsx"},{"name":"Tooltip","sourcePath":"components/feedback/Tooltip.jsx"},{"name":"Checkbox","sourcePath":"components/forms/Checkbox.jsx"},{"name":"Input","sourcePath":"components/forms/Input.jsx"},{"name":"Radio","sourcePath":"components/forms/Radio.jsx"},{"name":"SearchBox","sourcePath":"components/forms/SearchBox.jsx"},{"name":"Select","sourcePath":"components/forms/Select.jsx"},{"name":"Switch","sourcePath":"components/forms/Switch.jsx"},{"name":"Textarea","sourcePath":"components/forms/Textarea.jsx"},{"name":"Icon","sourcePath":"components/icons/Icon.jsx"},{"name":"Breadcrumb","sourcePath":"components/navigation/Breadcrumb.jsx"},{"name":"Tabs","sourcePath":"components/navigation/Tabs.jsx"},{"name":"TopNav","sourcePath":"components/navigation/TopNav.jsx"}],"sourceHashes":{"chat-screens.jsx":"bb3cb1965758","components/actions/Button.jsx":"4601bead2766","components/actions/IconButton.jsx":"cd28f6cb771a","components/brand/Logo.jsx":"733b4baf09b5","components/display/Avatar.jsx":"9dfddbca7abe","components/display/Badge.jsx":"e2430db46c44","components/display/Card.jsx":"9f113657be97","components/display/Divider.jsx":"56af5a3f7004","components/display/EmptyState.jsx":"4474bf267d29","components/display/Pagination.jsx":"cc3fcac26303","components/display/StatCard.jsx":"c90a5b7295d7","components/display/Table.jsx":"cabc731c853d","components/display/Tag.jsx":"01e7d2f05f00","components/feedback/Alert.jsx":"f05256110055","components/feedback/Modal.jsx":"275baf67dabe","components/feedback/ProgressBar.jsx":"f65b9cf3c89a","components/feedback/Spinner.jsx":"59eb33716da3","components/feedback/Toast.jsx":"89518458788b","components/feedback/Tooltip.jsx":"43098c550e43","components/forms/Checkbox.jsx":"a913d7e6ddaa","components/forms/Input.jsx":"7141eb65b52f","components/forms/Radio.jsx":"b339922326d4","components/forms/SearchBox.jsx":"473b2d918960","components/forms/Select.jsx":"03b8ac90b4cf","components/forms/Switch.jsx":"08c29a140e6c","components/forms/Textarea.jsx":"53ac5ea5cb5c","components/icons/Icon.jsx":"1fe43721e6c5","components/icons/icon-data.js":"cc095ef63686","components/navigation/Breadcrumb.jsx":"fa8a6f91839e","components/navigation/Tabs.jsx":"6fc9ab5eefb7","components/navigation/TopNav.jsx":"d0cea6e2f105","design_handoff_chat_feature/design/chat-screens.jsx":"6b77d87d72cf","ios-frame.jsx":"be3343be4b51","tweaks-panel.jsx":"6591467622ed","ui_kits/admin-web/data.js":"d71c2b721bcf","ui_kits/admin-web/screens.jsx":"6cc85eb34f7e","ui_kits/property-dashboard/charts.jsx":"e3c70853797b","ui_kits/property-dashboard/data.js":"1e41ff74119e","ui_kits/property-dashboard/screens.jsx":"1260df38aa2d","ui_kits/property-dashboard/tweaks-panel.jsx":"6591467622ed","ui_kits/tenant-app/data.js":"0fba81bd605a"},"inlinedExternals":[],"unexposedExports":[{"name":"icons","sourcePath":"components/icons/icon-data.js"}]} */

(() => {

const __ds_ns = (window.WarbaDesignSystem_e413fa = window.WarbaDesignSystem_e413fa || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// chat-screens.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
// chat-screens.jsx — Warba Chat Feature — Screen Components
// Exports to window: ConversationsScreen, ChatThreadScreen

/* ── Warba DS color tokens ────────────────────────────────── */
const WC = {
  brand: '#1C1F2A',
  accent: '#BD9A5F',
  accentSoft: '#F2EBD8',
  accentMid: '#E5D6AE',
  bg: '#F7F6F2',
  white: '#FFFFFF',
  muted: '#7A7D85',
  hairline: '#E6E2DA',
  success: '#58BB37',
  bgDark: '#0F1117',
  cardDark: '#1C1F2A',
  recvDark: '#2A2D38',
  hairDark: '#3A3D47',
  mutedDark: '#C4BEB6',
  barDark: '#171A22'
};

/* ── Primitives ───────────────────────────────────────────── */
const Ico = ({
  d,
  size = 20,
  c = 'currentColor',
  sw = 1.9
}) => /*#__PURE__*/React.createElement("svg", {
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: c,
  strokeWidth: sw,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  style: {
    display: 'block'
  }
}, /*#__PURE__*/React.createElement("path", {
  d: d
}));
const Av = ({
  t,
  bg = WC.accent,
  sz = 44,
  fs
}) => /*#__PURE__*/React.createElement("div", {
  style: {
    width: sz,
    height: sz,
    borderRadius: '50%',
    background: bg,
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: fs || Math.round(sz * 0.37),
    fontWeight: 600,
    flexShrink: 0,
    letterSpacing: '-0.01em'
  }
}, t);
const RoleChip = ({
  role,
  dark
}) => {
  const M = {
    Tenant: {
      bg: WC.accentSoft,
      c: '#8B6B3D'
    },
    Support: {
      bg: dark ? '#2A2D38' : WC.hairline,
      c: dark ? WC.mutedDark : '#494C56'
    },
    Management: {
      bg: WC.brand,
      c: '#fff'
    },
    Announcement: {
      bg: dark ? 'rgba(189,154,95,0.15)' : '#E8DCC8',
      c: dark ? WC.accent : '#7A5A2A'
    }
  };
  const s = M[role] || M.Support;
  return /*#__PURE__*/React.createElement("span", {
    style: {
      background: s.bg,
      color: s.c,
      fontSize: 9,
      fontWeight: 700,
      letterSpacing: '0.07em',
      padding: '2px 5px',
      borderRadius: 3,
      textTransform: 'uppercase',
      whiteSpace: 'nowrap',
      flexShrink: 0
    }
  }, role);
};
const UnreadBadge = ({
  n
}) => /*#__PURE__*/React.createElement("div", {
  style: {
    background: WC.accent,
    color: '#fff',
    fontSize: 10.5,
    fontWeight: 700,
    minWidth: 19,
    height: 19,
    borderRadius: 10,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0 5px',
    flexShrink: 0
  }
}, n);
const TickMarks = ({
  read
}) => /*#__PURE__*/React.createElement("svg", {
  width: 16,
  height: 10,
  viewBox: "0 0 16 10",
  fill: "none"
}, /*#__PURE__*/React.createElement("polyline", {
  points: "1,5.5 3.5,8 8,2",
  stroke: read ? WC.accentSoft : WC.muted,
  strokeWidth: "1.8",
  strokeLinecap: "round",
  strokeLinejoin: "round"
}), /*#__PURE__*/React.createElement("polyline", {
  points: "4.5,5.5 7,8 11.5,2",
  stroke: read ? WC.accentSoft : WC.muted,
  strokeWidth: "1.8",
  strokeLinecap: "round",
  strokeLinejoin: "round"
}));

/* ── Screen 1: Conversations List ────────────────────────── */
const CONVOS = [{
  id: 'a0',
  i: 'TB',
  bg: '#2A2D38',
  name: 'Tower B Maintenance',
  role: 'Announcement',
  last: 'Scheduled water shutdown Friday 9AM–2PM',
  time: '10:15 AM',
  unread: 0,
  pinned: true
}, {
  id: 'c1',
  i: 'SA',
  bg: '#B05C3A',
  name: 'Sara Al-Rashid',
  role: 'Tenant',
  last: 'My AC unit is still not working, can you check?',
  time: '9:42 AM',
  unread: 3
}, {
  id: 'c2',
  i: 'AH',
  bg: '#3A68B0',
  name: 'Ahmed Hassan',
  role: 'Tenant',
  last: 'When can I expect the repairman to arrive?',
  time: 'Yesterday',
  unread: 1
}, {
  id: 'c3',
  i: 'SP',
  bg: '#3A9B6B',
  name: 'Support #1024',
  role: 'Support',
  last: 'Your ticket has been resolved. Thank you!',
  time: 'Mon'
}, {
  id: 'c4',
  i: 'GU',
  bg: '#767880',
  name: 'General Updates',
  role: 'Management',
  last: 'Q2 maintenance schedule is now available for review',
  time: 'Jun 20'
}];
function FilterTabs({
  dark
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      background: dark ? WC.cardDark : WC.white,
      borderBottom: `1px solid ${dark ? WC.hairDark : WC.hairline}`
    }
  }, ['All', 'Support', 'Announcements'].map((t, i) => /*#__PURE__*/React.createElement("div", {
    key: t,
    style: {
      flex: 1,
      textAlign: 'center',
      padding: '12px 0',
      fontSize: 13,
      fontWeight: i === 0 ? 600 : 400,
      color: i === 0 ? WC.accent : dark ? WC.mutedDark : WC.muted,
      borderBottom: `2px solid ${i === 0 ? WC.accent : 'transparent'}`
    }
  }, t)));
}
function ConvoRow({
  i,
  bg,
  name,
  role,
  last,
  time,
  unread,
  pinned,
  dark
}) {
  const u = unread > 0;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: '11px 16px',
      background: u ? dark ? 'rgba(189,154,95,0.06)' : 'rgba(189,154,95,0.04)' : dark ? WC.cardDark : WC.white,
      borderBottom: `1px solid ${dark ? WC.hairDark : WC.hairline}`
    }
  }, /*#__PURE__*/React.createElement(Av, {
    t: i,
    bg: bg,
    sz: 46
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 5,
      minWidth: 0,
      flex: 1
    }
  }, pinned && /*#__PURE__*/React.createElement("svg", {
    width: 10,
    height: 13,
    viewBox: "0 0 24 24",
    fill: WC.accent,
    style: {
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12 2l1.6 4.8H18l-4 3 1.5 4.7L12 12 8.5 14.5 10 9.8l-4-3h4.4z"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "12",
    y1: "15",
    x2: "12",
    y2: "21",
    stroke: WC.accent,
    strokeWidth: "2.5",
    strokeLinecap: "round"
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 14.5,
      fontWeight: u ? 700 : 500,
      color: dark ? '#fff' : WC.brand,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    }
  }, name)), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11.5,
      color: u ? WC.accent : dark ? WC.mutedDark : WC.muted,
      flexShrink: 0,
      marginLeft: 8
    }
  }, time)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 5,
      minWidth: 0,
      flex: 1
    }
  }, /*#__PURE__*/React.createElement(RoleChip, {
    role: role,
    dark: dark
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: u ? dark ? '#EDEDF0' : WC.brand : dark ? WC.mutedDark : WC.muted,
      fontWeight: u ? 500 : 400,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      flex: 1
    }
  }, last)), u && /*#__PURE__*/React.createElement(UnreadBadge, {
    n: unread
  }))));
}
function ConversationsScreen({
  dark
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      width: '100%',
      height: '100%',
      background: dark ? WC.bgDark : WC.bg,
      display: 'flex',
      flexDirection: 'column',
      fontFamily: 'Poppins, system-ui, sans-serif',
      position: 'relative'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      paddingTop: 58,
      paddingBottom: 13,
      paddingLeft: 16,
      paddingRight: 16,
      background: dark ? WC.barDark : WC.brand,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 21,
      fontWeight: 700,
      color: '#fff',
      letterSpacing: '-0.02em'
    }
  }, "Messages"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 18,
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    d: "M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z",
    size: 22,
    c: "rgba(255,255,255,0.85)"
  }), /*#__PURE__*/React.createElement(Ico, {
    d: "M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z",
    size: 21,
    c: "rgba(255,255,255,0.85)"
  }))), /*#__PURE__*/React.createElement(FilterTabs, {
    dark: dark
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflowY: 'auto'
    }
  }, CONVOS.map(c => /*#__PURE__*/React.createElement(ConvoRow, _extends({
    key: c.id
  }, c, {
    dark: dark
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 34,
      background: dark ? WC.bgDark : WC.bg,
      flexShrink: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 134,
      height: 5,
      borderRadius: 3,
      background: dark ? 'rgba(255,255,255,0.3)' : 'rgba(28,31,42,0.2)'
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: 52,
      right: 18,
      width: 52,
      height: 52,
      borderRadius: 16,
      background: WC.accent,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 4px 18px rgba(189,154,95,0.55)',
      zIndex: 5
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    d: "M12 5v14M5 12h14",
    size: 22,
    c: "#fff",
    sw: 2.5
  })));
}

/* ── Screen 2 & 3: Chat Thread ───────────────────────────── */
const MSGS = [{
  id: 'm1',
  text: "Hello, my AC unit hasn't been working since Monday. Can someone please take a look?",
  sent: false,
  time: '9:35 AM'
}, {
  id: 'm2',
  text: "Hi Sara, I've logged a maintenance request. A technician will visit between 2–4 PM today.",
  sent: true,
  ai: true,
  time: '9:37 AM',
  read: true
}, {
  id: 'm3',
  text: "Could you confirm your apartment number for the technician?",
  sent: true,
  ai: true,
  time: '9:38 AM',
  delivered: true
}, {
  id: 'm4',
  text: "It's Apartment 14B, Building A. Thank you so much!",
  sent: false,
  time: '9:42 AM'
}, {
  id: 'm5',
  text: "Back now — I'll make sure the technician contacts you directly. Thanks for your patience!",
  sent: true,
  time: '9:55 AM',
  delivered: true
}];
function ChatAppBar({
  dark
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      paddingTop: 58,
      paddingBottom: 10,
      paddingLeft: 12,
      paddingRight: 14,
      background: dark ? WC.barDark : WC.brand,
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    d: "M15 18l-6-6 6-6",
    size: 22,
    c: "rgba(255,255,255,0.9)"
  }), /*#__PURE__*/React.createElement(Av, {
    t: "SA",
    bg: "#B05C3A",
    sz: 38
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 15,
      fontWeight: 600,
      color: '#fff',
      lineHeight: 1.2
    }
  }, "Sara Al-Rashid"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 4,
      marginTop: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 7,
      height: 7,
      borderRadius: '50%',
      background: WC.success
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11.5,
      color: 'rgba(255,255,255,0.6)'
    }
  }, "Online"))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 16,
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    d: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.15 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.06 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21 16.92z",
    size: 20,
    c: "rgba(255,255,255,0.85)"
  }), /*#__PURE__*/React.createElement(Ico, {
    d: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 8v4M12 16h.01",
    size: 20,
    c: "rgba(255,255,255,0.85)"
  })));
}
function DateSeparator({
  dark
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '14px 20px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 1,
      background: dark ? WC.hairDark : WC.hairline
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      fontWeight: 600,
      color: dark ? WC.mutedDark : WC.muted,
      letterSpacing: '0.07em',
      textTransform: 'uppercase'
    }
  }, "Today"), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 1,
      background: dark ? WC.hairDark : WC.hairline
    }
  }));
}
function AnnouncementBanner({
  dark
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      margin: '10px 14px 4px',
      background: dark ? 'rgba(189,154,95,0.10)' : WC.accentSoft,
      border: `1px solid ${dark ? 'rgba(189,154,95,0.22)' : WC.accentMid}`,
      borderRadius: 14,
      padding: '11px 13px',
      display: 'flex',
      alignItems: 'flex-start',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 34,
      height: 34,
      borderRadius: 10,
      background: WC.accent,
      flexShrink: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement("svg", {
    width: 17,
    height: 17,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "#fff",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("polygon", {
    points: "11 5 6 9 2 9 2 15 6 15 11 19 11 5"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M15.54 8.46a5 5 0 0 1 0 7.07"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M19.07 4.93a10 10 0 0 1 0 14.14"
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      marginBottom: 4
    }
  }, /*#__PURE__*/React.createElement(RoleChip, {
    role: "Announcement",
    dark: dark
  }), /*#__PURE__*/React.createElement("svg", {
    width: 10,
    height: 10,
    viewBox: "0 0 24 24",
    fill: WC.accent
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12 2l1.6 4.8H18l-4 3 1.5 4.7L12 12 8.5 14.5 10 9.8l-4-3h4.4z"
  }))), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 13.5,
      color: dark ? '#EDEDF0' : WC.brand,
      lineHeight: 1.42,
      margin: 0,
      fontWeight: 500
    }
  }, "Tower B \u2014 Water Maintenance Friday, 9AM\u20132PM. Please store water in advance."), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: dark ? WC.mutedDark : WC.muted,
      marginTop: 5,
      display: 'block'
    }
  }, "Building Management \xB7 8:00 AM")));
}

/* ── Away mode banner ───────────────────────────────────── */
function AwayBanner({
  dark
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      margin: '0 12px 8px',
      background: dark ? 'rgba(189,154,95,0.08)' : '#F2EBD8',
      border: `1px solid ${dark ? 'rgba(189,154,95,0.22)' : '#E5D6AE'}`,
      borderRadius: 10,
      padding: '7px 12px',
      display: 'flex',
      alignItems: 'center',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: '#BD9A5F',
      flexShrink: 0
    }
  }, "\u2726"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: dark ? '#C4BEB6' : '#7A5A2A',
      flex: 1,
      lineHeight: 1.4
    }
  }, /*#__PURE__*/React.createElement("strong", {
    style: {
      fontWeight: 600
    }
  }, "AI is handling replies"), " while you're away"), /*#__PURE__*/React.createElement("div", {
    style: {
      width: 6,
      height: 6,
      borderRadius: '50%',
      background: '#BD9A5F',
      flexShrink: 0,
      animation: 'wcpulse 2s ease-in-out infinite'
    }
  }));
}

/* ── AI auto-reply bubble (right-aligned, distinct style) ── */
function AiBubble({
  text,
  time,
  read,
  dark,
  aiStyle,
  aiLabel
}) {
  const S = {
    Navy: {
      bg: '#1C1F2A',
      fg: '#FFFFFF',
      border: 'none'
    },
    Tonal: {
      bg: '#494C56',
      fg: '#FFFFFF',
      border: 'none'
    },
    Outlined: {
      bg: dark ? 'rgba(255,255,255,0.04)' : 'rgba(28,31,42,0.05)',
      fg: dark ? '#EDEDF0' : '#1C1F2A',
      border: `1.5px dashed ${dark ? '#767880' : '#1C1F2A'}`
    }
  };
  const s = S[aiStyle] || S.Navy;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'flex-end',
      padding: '3px 14px 1px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: '74%'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      background: s.bg,
      border: s.border !== 'none' ? s.border : undefined,
      borderRadius: '16px 16px 4px 16px',
      padding: '9px 13px',
      boxShadow: aiStyle !== 'Outlined' ? '0 1px 6px rgba(0,0,0,0.22)' : 'none'
    }
  }, aiLabel === 'Badge' && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4,
      background: 'rgba(189,154,95,0.22)',
      borderRadius: 4,
      padding: '2px 7px',
      marginBottom: 7
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 9,
      color: '#BD9A5F'
    }
  }, "\u2726"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 9,
      fontWeight: 700,
      color: '#BD9A5F',
      letterSpacing: '0.06em',
      textTransform: 'uppercase'
    }
  }, "AI \xB7 Auto-reply")), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 13.5,
      color: s.fg,
      lineHeight: 1.45,
      margin: 0
    }
  }, text)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'flex-end',
      alignItems: 'center',
      gap: 3,
      marginTop: 3,
      paddingRight: 2
    }
  }, aiLabel === 'Icon' && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 10,
      color: dark ? WC.mutedDark : WC.muted
    }
  }, "\u2726"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 10.5,
      color: dark ? WC.mutedDark : WC.muted
    }
  }, time), /*#__PURE__*/React.createElement(TickMarks, {
    read: read
  }))));
}

/* ── Staff + tenant bubbles ──────────────────────────────── */
function Bubble({
  text,
  sent,
  ai,
  time,
  read,
  delivered,
  dark,
  aiStyle,
  aiLabel
}) {
  if (sent && ai) return /*#__PURE__*/React.createElement(AiBubble, {
    text: text,
    time: time,
    read: read,
    dark: dark,
    aiStyle: aiStyle,
    aiLabel: aiLabel
  });
  if (sent) return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'flex-end',
      padding: '3px 14px 1px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: '74%'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      background: WC.accent,
      borderRadius: '16px 16px 4px 16px',
      padding: '9px 13px',
      boxShadow: '0 1px 4px rgba(0,0,0,0.15)'
    }
  }, /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 13.5,
      color: '#fff',
      lineHeight: 1.45,
      margin: 0
    }
  }, text)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'flex-end',
      alignItems: 'center',
      gap: 3,
      marginTop: 3,
      paddingRight: 2
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 10.5,
      color: dark ? WC.mutedDark : WC.muted
    }
  }, time), /*#__PURE__*/React.createElement(TickMarks, {
    read: read
  }))));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'flex-start',
      padding: '3px 14px 1px',
      gap: 8,
      alignItems: 'flex-end'
    }
  }, /*#__PURE__*/React.createElement(Av, {
    t: "SA",
    bg: "#B05C3A",
    sz: 28,
    fs: 11
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: '74%'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      background: dark ? WC.recvDark : '#EDECEA',
      borderRadius: '16px 16px 16px 4px',
      padding: '9px 13px',
      boxShadow: dark ? 'none' : '0 1px 3px rgba(0,0,0,0.07)'
    }
  }, /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 13.5,
      color: dark ? '#EDEDF0' : WC.brand,
      lineHeight: 1.45,
      margin: 0
    }
  }, text)), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 10.5,
      color: dark ? WC.mutedDark : WC.muted,
      marginTop: 3,
      display: 'block',
      paddingLeft: 2
    }
  }, time)));
}
function TypingIndicator({
  dark
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'flex-start',
      padding: '5px 14px',
      gap: 8,
      alignItems: 'flex-end'
    }
  }, /*#__PURE__*/React.createElement(Av, {
    t: "SA",
    bg: "#B05C3A",
    sz: 28,
    fs: 11
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      background: dark ? WC.recvDark : '#EDECEA',
      borderRadius: '16px 16px 16px 4px',
      padding: '11px 14px',
      display: 'flex',
      gap: 5,
      alignItems: 'center'
    }
  }, [0, 1, 2].map(i => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      width: 7,
      height: 7,
      borderRadius: '50%',
      background: dark ? WC.mutedDark : WC.muted,
      animation: `wcdot 1.4s ease-in-out ${i * 0.18}s infinite`
    }
  }))));
}
function ChatInputBar({
  dark
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      padding: '9px 12px',
      background: dark ? WC.barDark : WC.white,
      borderTop: `1px solid ${dark ? WC.hairDark : WC.hairline}`
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 37,
      height: 37,
      borderRadius: '50%',
      background: dark ? '#2A2D38' : '#F1F0ED',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    d: "M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48",
    size: 17,
    c: dark ? WC.mutedDark : WC.muted
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 37,
      borderRadius: 19,
      background: dark ? '#2A2D38' : '#F1F0ED',
      display: 'flex',
      alignItems: 'center',
      padding: '0 14px'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13.5,
      color: dark ? '#5A5D68' : WC.muted
    }
  }, "Type a message\u2026")), /*#__PURE__*/React.createElement("div", {
    style: {
      width: 37,
      height: 37,
      borderRadius: '50%',
      background: WC.accent,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      boxShadow: '0 2px 8px rgba(189,154,95,0.4)'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    d: "M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z",
    size: 17,
    c: "#fff",
    sw: 2.2
  })));
}
function ChatThreadScreen({
  dark,
  aiStyle = 'Navy',
  aiLabel = 'Badge',
  awayMode = false
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      width: '100%',
      height: '100%',
      background: dark ? WC.bgDark : WC.bg,
      display: 'flex',
      flexDirection: 'column',
      fontFamily: 'Poppins, system-ui, sans-serif'
    }
  }, /*#__PURE__*/React.createElement("style", null, `@keyframes wcdot{0%,60%,100%{transform:translateY(0);opacity:.4}30%{transform:translateY(-5px);opacity:1}} @keyframes wcpulse{0%,100%{opacity:.5;transform:scale(1)}50%{opacity:1;transform:scale(1.35)}}`), /*#__PURE__*/React.createElement(ChatAppBar, {
    dark: dark
  }), awayMode && /*#__PURE__*/React.createElement(AwayBanner, {
    dark: dark
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflowY: 'auto',
      paddingTop: 4,
      paddingBottom: 8
    }
  }, /*#__PURE__*/React.createElement(AnnouncementBanner, {
    dark: dark
  }), /*#__PURE__*/React.createElement(DateSeparator, {
    dark: dark
  }), MSGS.map(m => /*#__PURE__*/React.createElement(Bubble, _extends({
    key: m.id
  }, m, {
    dark: dark,
    aiStyle: aiStyle,
    aiLabel: aiLabel
  }))), /*#__PURE__*/React.createElement(TypingIndicator, {
    dark: dark
  })), /*#__PURE__*/React.createElement(ChatInputBar, {
    dark: dark
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 34,
      background: dark ? WC.bgDark : WC.white,
      flexShrink: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 134,
      height: 5,
      borderRadius: 3,
      background: dark ? 'rgba(255,255,255,0.3)' : 'rgba(28,31,42,0.2)'
    }
  })));
}
Object.assign(window, {
  ConversationsScreen,
  ChatThreadScreen
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "chat-screens.jsx", error: String((e && e.message) || e) }); }

// components/brand/Logo.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Warba United logo. Real brand artwork (PNG) lives in assets/logos.
 * Because the bundle can be loaded from any path, pass `basePath` pointing
 * at the assets/logos folder relative to the current page (default "assets/logos").
 *
 * variant: "horizontal" | "vertical" | "mark" | "reverse-h" | "reverse-mark"
 * lang: "en" | "ar"
 * Brand rule: use on white/light or the navy reverse only — never recolour,
 * skew, box, shadow, or place on busy/gradient backgrounds. Min height 150px digital.
 */
function Logo({
  variant = "horizontal",
  lang = "en",
  basePath = "assets/logos",
  height,
  alt = "Warba United",
  style,
  ...rest
}) {
  const map = {
    horizontal: lang === "ar" ? "logo-ar-color-h.png" : "logo-en-color-h.png",
    vertical: "logo-en-color-v.png",
    mark: "mark.png",
    "reverse-h": lang === "ar" ? "logo-ar-reverse-h.png" : "logo-en-reverse-h.png",
    "reverse-mark": "mark-reverse.png"
  };
  const file = map[variant] || map.horizontal;
  const defaultH = variant === "mark" || variant === "reverse-mark" ? 40 : variant === "vertical" ? 72 : 32;
  return /*#__PURE__*/React.createElement("img", _extends({
    src: `${basePath}/${file}`,
    alt: alt,
    style: {
      height: height || defaultH,
      width: "auto",
      display: "block",
      objectFit: "contain",
      ...style
    }
  }, rest));
}
Object.assign(__ds_scope, { Logo, __ds_default_components_brand_Logo_1q8yv4x: Logo });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/brand/Logo.jsx", error: String((e && e.message) || e) }); }

// components/display/Avatar.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Avatar — image or initials, with optional ring. Camel tint default. */
function Avatar({
  name = "",
  src,
  size = 40,
  square = false,
  style,
  ...rest
}) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();
  return /*#__PURE__*/React.createElement("span", _extends({
    style: {
      width: size,
      height: size,
      flex: "none",
      borderRadius: square ? "var(--radius-md)" : "50%",
      background: src ? "transparent" : "var(--accent-soft)",
      color: "var(--accent-press)",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
      fontFamily: "var(--font-sans)",
      fontWeight: "var(--weight-bold)",
      fontSize: Math.round(size * 0.38),
      letterSpacing: "0.01em",
      ...style
    }
  }, rest), src ? /*#__PURE__*/React.createElement("img", {
    src: src,
    alt: name,
    style: {
      width: "100%",
      height: "100%",
      objectFit: "cover"
    }
  }) : initials);
}
Object.assign(__ds_scope, { Avatar, __ds_default_components_display_Avatar_1dmo83i: Avatar });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/Avatar.jsx", error: String((e && e.message) || e) }); }

// components/display/Card.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Signature Warba card: white surface, hairline border, 14px radius,
 * subtle cool-grey shadow. Optional header (title + actions) and padding control.
 */
function Card({
  children,
  title,
  subtitle,
  actions,
  padding = 20,
  hoverable = false,
  inverse = false,
  style,
  ...rest
}) {
  const [hover, setHover] = React.useState(false);
  return /*#__PURE__*/React.createElement("div", _extends({
    onMouseEnter: () => hoverable && setHover(true),
    onMouseLeave: () => hoverable && setHover(false),
    style: {
      background: inverse ? "var(--surface-inverse)" : "var(--surface-card)",
      color: inverse ? "var(--text-on-inverse)" : "var(--text-body)",
      border: `var(--border-width) solid ${inverse ? "transparent" : "var(--border-hairline)"}`,
      borderRadius: "var(--radius-lg)",
      boxShadow: hover ? "var(--elevation-card-hover)" : "var(--elevation-card)",
      transition: "box-shadow var(--duration) var(--ease-standard), transform var(--duration) var(--ease-standard)",
      transform: hover ? "translateY(-2px)" : "none",
      overflow: "hidden",
      fontFamily: "var(--font-sans)",
      ...style
    }
  }, rest), (title || actions) && /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 12,
      padding: `${padding}px ${padding}px 0`
    }
  }, /*#__PURE__*/React.createElement("div", null, title && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: "var(--fs-h4)",
      fontWeight: "var(--weight-bold)",
      color: inverse ? "var(--text-on-inverse)" : "var(--text-strong)"
    }
  }, title), subtitle && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: "var(--fs-body-sm)",
      color: "var(--text-muted)",
      marginTop: 2
    }
  }, subtitle)), actions && /*#__PURE__*/React.createElement("div", {
    style: {
      flex: "none"
    }
  }, actions)), /*#__PURE__*/React.createElement("div", {
    style: {
      padding
    }
  }, children));
}
Object.assign(__ds_scope, { Card, __ds_default_components_display_Card_4cna3d: Card });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/Card.jsx", error: String((e && e.message) || e) }); }

// components/display/Divider.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Hairline divider. `vertical` for inline separators, `label` for a centred caption. */
function Divider({
  vertical = false,
  label,
  spacing = 16,
  style,
  ...rest
}) {
  if (vertical) {
    return /*#__PURE__*/React.createElement("span", _extends({
      style: {
        width: 1,
        alignSelf: "stretch",
        background: "var(--divider)",
        margin: `0 ${spacing}px`,
        ...style
      }
    }, rest));
  }
  if (label) {
    return /*#__PURE__*/React.createElement("div", _extends({
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        margin: `${spacing}px 0`,
        ...style
      }
    }, rest), /*#__PURE__*/React.createElement("span", {
      style: {
        flex: 1,
        height: 1,
        background: "var(--divider)"
      }
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: "var(--fs-caption)",
        fontWeight: "var(--weight-bold)",
        letterSpacing: "var(--ls-overline)",
        textTransform: "uppercase",
        color: "var(--text-muted)",
        fontFamily: "var(--font-sans)"
      }
    }, label), /*#__PURE__*/React.createElement("span", {
      style: {
        flex: 1,
        height: 1,
        background: "var(--divider)"
      }
    }));
  }
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      height: 1,
      background: "var(--divider)",
      margin: `${spacing}px 0`,
      ...style
    }
  }, rest));
}
Object.assign(__ds_scope, { Divider, __ds_default_components_display_Divider_1o50ypy: Divider });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/Divider.jsx", error: String((e && e.message) || e) }); }

// components/display/Table.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Data table. Pass `columns` (key, header, align, width, render) and `rows`.
 * Zebra-free, hairline row separators, sticky-ready head. Money columns
 * right-align by convention. RTL respected via the container `dir`.
 */
function Table({
  columns = [],
  rows = [],
  onRowClick,
  dense = false,
  dir,
  style,
  ...rest
}) {
  const pad = dense ? "10px 14px" : "14px 16px";
  return /*#__PURE__*/React.createElement("div", _extends({
    dir: dir,
    style: {
      width: "100%",
      overflowX: "auto",
      fontFamily: "var(--font-sans)",
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement("table", {
    style: {
      width: "100%",
      borderCollapse: "collapse",
      fontSize: "var(--fs-body-sm)"
    }
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, columns.map(c => /*#__PURE__*/React.createElement("th", {
    key: c.key,
    style: {
      textAlign: c.align || "start",
      padding: pad,
      fontSize: "var(--fs-caption)",
      fontWeight: "var(--weight-bold)",
      letterSpacing: "0.06em",
      textTransform: "uppercase",
      color: "var(--text-muted)",
      borderBottom: "1px solid var(--border-hairline)",
      whiteSpace: "nowrap",
      width: c.width,
      background: "var(--surface-card)"
    }
  }, c.header)))), /*#__PURE__*/React.createElement("tbody", null, rows.map((row, i) => /*#__PURE__*/React.createElement("tr", {
    key: row.id ?? i,
    onClick: onRowClick ? () => onRowClick(row) : undefined,
    style: {
      cursor: onRowClick ? "pointer" : "default",
      transition: "background var(--duration) var(--ease-standard)"
    },
    onMouseEnter: e => {
      if (onRowClick) e.currentTarget.style.background = "var(--surface-sunken)";
    },
    onMouseLeave: e => {
      if (onRowClick) e.currentTarget.style.background = "transparent";
    }
  }, columns.map(c => /*#__PURE__*/React.createElement("td", {
    key: c.key,
    style: {
      textAlign: c.align || "start",
      padding: pad,
      color: "var(--text-body)",
      borderBottom: i === rows.length - 1 ? "none" : "1px solid var(--border-hairline)",
      verticalAlign: "middle",
      whiteSpace: c.nowrap ? "nowrap" : undefined,
      fontVariantNumeric: c.align === "end" ? "tabular-nums" : undefined
    }
  }, c.render ? c.render(row) : row[c.key])))))));
}
Object.assign(__ds_scope, { Table, __ds_default_components_display_Table_1v3w13: Table });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/Table.jsx", error: String((e && e.message) || e) }); }

// components/feedback/ProgressBar.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Linear progress bar. Pass `value` 0–100, or omit for indeterminate. */
function ProgressBar({
  value,
  tone = "accent",
  height = 8,
  label,
  style,
  ...rest
}) {
  const fills = {
    accent: "var(--accent)",
    success: "var(--success)",
    danger: "var(--error)",
    navy: "var(--surface-inverse)"
  };
  const fill = fills[tone] || fills.accent;
  const indeterminate = value == null;
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      width: "100%",
      fontFamily: "var(--font-sans)",
      ...style
    }
  }, rest), label && /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      marginBottom: 6,
      fontSize: "var(--fs-caption)",
      color: "var(--text-muted)",
      fontWeight: "var(--weight-medium)"
    }
  }, /*#__PURE__*/React.createElement("span", null, label), !indeterminate && /*#__PURE__*/React.createElement("span", {
    style: {
      fontVariantNumeric: "tabular-nums"
    }
  }, Math.round(value), "%")), /*#__PURE__*/React.createElement("div", {
    style: {
      width: "100%",
      height,
      background: "var(--fill-soft)",
      borderRadius: 999,
      overflow: "hidden"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      height: "100%",
      borderRadius: 999,
      background: fill,
      width: indeterminate ? "35%" : `${Math.max(0, Math.min(100, value))}%`,
      transition: "width var(--duration-slow) var(--ease-out)",
      animation: indeterminate ? "wb-indet 1.2s ease-in-out infinite" : "none"
    }
  })));
}
Object.assign(__ds_scope, { ProgressBar, __ds_default_components_feedback_ProgressBar_1i5r454: ProgressBar });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/ProgressBar.jsx", error: String((e && e.message) || e) }); }

// components/feedback/Spinner.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Spinner — camel ring by default; pass color to override. */
function Spinner({
  size = 24,
  thickness = 2.5,
  color = "var(--accent)",
  style,
  ...rest
}) {
  return /*#__PURE__*/React.createElement("span", _extends({
    style: {
      width: size,
      height: size,
      display: "inline-block",
      flex: "none",
      border: `${thickness}px solid var(--fill-soft)`,
      borderTopColor: color,
      borderRadius: "50%",
      animation: "wb-spin 0.7s linear infinite",
      ...style
    }
  }, rest));
}
Object.assign(__ds_scope, { Spinner, __ds_default_components_feedback_Spinner_10l44jx: Spinner });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/Spinner.jsx", error: String((e && e.message) || e) }); }

// components/feedback/Tooltip.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Tooltip — hover a trigger to show a small navy bubble. */
function Tooltip({
  label,
  placement = "top",
  children,
  style,
  ...rest
}) {
  const [show, setShow] = React.useState(false);
  const pos = {
    top: {
      bottom: "calc(100% + 8px)",
      left: "50%",
      transform: "translateX(-50%)"
    },
    bottom: {
      top: "calc(100% + 8px)",
      left: "50%",
      transform: "translateX(-50%)"
    },
    left: {
      right: "calc(100% + 8px)",
      top: "50%",
      transform: "translateY(-50%)"
    },
    right: {
      left: "calc(100% + 8px)",
      top: "50%",
      transform: "translateY(-50%)"
    }
  }[placement];
  return /*#__PURE__*/React.createElement("span", _extends({
    style: {
      position: "relative",
      display: "inline-flex"
    },
    onMouseEnter: () => setShow(true),
    onMouseLeave: () => setShow(false)
  }, rest), children, show && /*#__PURE__*/React.createElement("span", {
    style: {
      position: "absolute",
      zIndex: "var(--z-overlay)",
      whiteSpace: "nowrap",
      padding: "6px 10px",
      borderRadius: "var(--radius-sm)",
      background: "var(--raisin-black)",
      color: "#fff",
      fontFamily: "var(--font-sans)",
      fontSize: "var(--fs-caption)",
      fontWeight: "var(--weight-medium)",
      boxShadow: "var(--elevation-popover)",
      pointerEvents: "none",
      animation: "wb-fade-in var(--duration-fast) var(--ease-standard)",
      ...pos,
      ...style
    }
  }, label));
}
Object.assign(__ds_scope, { Tooltip, __ds_default_components_feedback_Tooltip_1lex2m1: Tooltip });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/Tooltip.jsx", error: String((e && e.message) || e) }); }

// components/forms/Radio.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** 16px radio — camel dot when selected. Group with shared `name`. */
function Radio({
  checked = false,
  onChange,
  label,
  name,
  value,
  disabled = false,
  id,
  style,
  ...rest
}) {
  const rid = id || (value ? "rb-" + String(value).replace(/\s+/g, "-").toLowerCase() : undefined);
  return /*#__PURE__*/React.createElement("label", {
    htmlFor: rid,
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: 10,
      cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? 0.5 : 1,
      fontFamily: "var(--font-sans)",
      ...style
    }
  }, /*#__PURE__*/React.createElement("input", _extends({
    id: rid,
    type: "radio",
    name: name,
    value: value,
    checked: checked,
    onChange: onChange,
    disabled: disabled
  }, rest, {
    style: {
      position: "absolute",
      opacity: 0,
      width: 0,
      height: 0
    }
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      width: 18,
      height: 18,
      flex: "none",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: "50%",
      background: "var(--surface-card)",
      boxShadow: checked ? "inset 0 0 0 1.5px var(--accent)" : "inset 0 0 0 1.5px var(--text-strong)",
      transition: "box-shadow var(--duration) var(--ease-standard)"
    }
  }, checked && /*#__PURE__*/React.createElement("span", {
    style: {
      width: 9,
      height: 9,
      borderRadius: "50%",
      background: "var(--accent)"
    }
  })), label && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: "var(--fs-body)",
      color: "var(--text-body)"
    }
  }, label));
}
Object.assign(__ds_scope, { Radio, __ds_default_components_forms_Radio_jyiy9r: Radio });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Radio.jsx", error: String((e && e.message) || e) }); }

// components/forms/Switch.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** On/off switch — camel track when on. */
function Switch({
  checked = false,
  onChange,
  label,
  disabled = false,
  size = "md",
  id,
  style,
  ...rest
}) {
  const dims = {
    sm: {
      w: 36,
      h: 20,
      k: 14
    },
    md: {
      w: 44,
      h: 24,
      k: 18
    }
  }[size] || {
    w: 44,
    h: 24,
    k: 18
  };
  const sid = id || (label ? "sw-" + label.replace(/\s+/g, "-").toLowerCase() : undefined);
  return /*#__PURE__*/React.createElement("label", {
    htmlFor: sid,
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: 10,
      cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? 0.5 : 1,
      fontFamily: "var(--font-sans)",
      ...style
    }
  }, /*#__PURE__*/React.createElement("input", _extends({
    id: sid,
    type: "checkbox",
    role: "switch",
    checked: checked,
    onChange: onChange,
    disabled: disabled
  }, rest, {
    style: {
      position: "absolute",
      opacity: 0,
      width: 0,
      height: 0
    }
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      width: dims.w,
      height: dims.h,
      flex: "none",
      borderRadius: 999,
      background: checked ? "var(--accent)" : "var(--raisin-40)",
      padding: 3,
      display: "inline-flex",
      alignItems: "center",
      justifyContent: checked ? "flex-end" : "flex-start",
      transition: "background var(--duration) var(--ease-standard)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: dims.k,
      height: dims.k,
      borderRadius: "50%",
      background: "#fff",
      boxShadow: "0 1px 2px rgb(60 72 88 / 0.3)",
      transition: "all var(--duration) var(--ease-standard)"
    }
  })), label && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: "var(--fs-body)",
      color: "var(--text-body)"
    }
  }, label));
}
Object.assign(__ds_scope, { Switch, __ds_default_components_forms_Switch_kgb19e: Switch });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Switch.jsx", error: String((e && e.message) || e) }); }

// components/forms/Textarea.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Multi-line text field with label, helper/error text. */
function Textarea({
  label,
  hint,
  error,
  rows = 4,
  disabled = false,
  required = false,
  id,
  style,
  dir,
  ...rest
}) {
  const [focus, setFocus] = React.useState(false);
  const tid = id || (label ? "ta-" + label.replace(/\s+/g, "-").toLowerCase() : undefined);
  const borderColor = error ? "var(--error)" : focus ? "var(--border-focus)" : "var(--border-hairline)";
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      gap: 6,
      width: "100%",
      fontFamily: "var(--font-sans)",
      ...style
    },
    dir: dir
  }, label && /*#__PURE__*/React.createElement("label", {
    htmlFor: tid,
    style: {
      fontSize: "var(--fs-body-sm)",
      fontWeight: "var(--weight-medium)",
      color: "var(--text-strong)"
    }
  }, label, required && /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--error)",
      marginInlineStart: 3
    }
  }, "*")), /*#__PURE__*/React.createElement("textarea", _extends({
    id: tid,
    rows: rows,
    disabled: disabled,
    onFocus: () => setFocus(true),
    onBlur: () => setFocus(false)
  }, rest, {
    style: {
      width: "100%",
      padding: "10px 12px",
      resize: "vertical",
      background: disabled ? "var(--surface-sunken)" : "var(--surface-card)",
      border: `var(--border-width) solid ${borderColor}`,
      borderRadius: "var(--radius-sm)",
      boxShadow: focus && !error ? "0 0 0 3px var(--ring-focus)" : "none",
      fontFamily: "var(--font-sans)",
      fontSize: "var(--fs-body)",
      color: "var(--text-body)",
      lineHeight: "var(--lh-normal)",
      transition: "border-color var(--duration) var(--ease-standard), box-shadow var(--duration) var(--ease-standard)"
    }
  })), (hint || error) && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: "var(--fs-caption)",
      color: error ? "var(--error)" : "var(--text-muted)"
    }
  }, error || hint));
}
Object.assign(__ds_scope, { Textarea, __ds_default_components_forms_Textarea_fj26by: Textarea });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Textarea.jsx", error: String((e && e.message) || e) }); }

// components/icons/icon-data.js
try { (() => {
// Generated by fig_materialize (moduleFormat: 'icon-data') — 59 icon(s)
// as { viewBox, body } SVG-markup entries. Render via the sibling Icon.jsx
// (<Icon name="AddCircle" />), or consume the path data directly.
const icons = {
  "AddCircle": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 9.75 0 C 4.374 0 0 4.374 0 9.75 C 0 15.126 4.374 19.5 9.75 19.5 C 15.126 19.5 19.5 15.126 19.5 9.75 C 19.5 4.374 15.126 0 9.75 0 Z M 14.25 10.5 L 10.5 10.5 L 10.5 14.25 L 9 14.25 L 9 10.5 L 5.25 10.5 L 5.25 9 L 9 9 L 9 5.25 L 10.5 5.25 L 10.5 9 L 14.25 9 L 14.25 10.5 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 2.250 2.250)\"/>"
  },
  "ArrowBack": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 9.932 1.591 L 4.307 7.216 L 17.341 7.216 L 17.341 9.466 L 4.307 9.466 L 9.932 15.091 L 8.341 16.682 L 0 8.341 L 8.341 0 L 9.932 1.591 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 3.097 3.659)\"/>"
  },
  "ArrowDown": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 9.466 0 L 9.466 13.034 L 15.091 7.409 L 16.682 9 L 8.341 17.341 L 0 9 L 1.591 7.409 L 7.216 13.034 L 7.216 0 L 9.466 0 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 3.659 3.563)\"/>"
  },
  "ArrowForward": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 9 0 L 17.341 8.341 L 9 16.682 L 7.409 15.091 L 13.034 9.466 L 0 9.466 L 0 7.216 L 13.034 7.216 L 7.409 1.591 L 9 0 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 3.563 3.659)\"/>"
  },
  "ArrowUp": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 8.341 0 L 16.682 8.341 L 15.091 9.932 L 9.466 4.307 L 9.466 17.341 L 7.216 17.341 L 7.216 4.307 L 1.591 9.932 L 0 8.341 L 8.341 0 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 3.659 3.097)\"/>"
  },
  "Ban": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 17.961 3.112 C 16.988 2.129 15.83 1.348 14.554 0.814 C 13.278 0.28 11.909 0.003 10.526 0 C 9.143 -0.003 7.772 0.267 6.494 0.794 C 5.215 1.322 4.053 2.097 3.075 3.075 C 2.097 4.053 1.322 5.215 0.794 6.494 C 0.267 7.772 -0.003 9.143 0 10.526 C 0.003 11.909 0.28 13.278 0.814 14.554 C 1.348 15.83 2.129 16.988 3.112 17.961 C 4.085 18.944 5.243 19.725 6.519 20.259 C 7.795 20.793 9.164 21.07 10.547 21.073 C 11.93 21.076 13.301 20.807 14.579 20.279 C 15.858 19.751 17.02 18.976 17.998 17.998 C 18.976 17.02 19.751 15.858 20.279 14.579 C 20.807 13.301 21.076 11.93 21.073 10.547 C 21.07 9.164 20.793 7.795 20.259 6.519 C 19.725 5.243 18.944 4.085 17.961 3.112 L 17.961 3.112 Z M 18.787 10.537 C 18.788 12.336 18.199 14.086 17.108 15.517 L 5.556 3.965 C 6.987 2.874 8.737 2.285 10.537 2.287 C 15.086 2.287 18.787 5.99 18.787 10.537 Z M 2.287 10.537 C 2.285 8.737 2.874 6.987 3.965 5.556 L 15.517 17.108 C 14.086 18.199 12.336 18.788 10.537 18.787 C 5.99 18.787 2.287 15.086 2.287 10.537 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 1.465 1.463)\"/>"
  },
  "Business": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 13.5 7.5 L 13.5 0 L 0 0 L 0 22.5 L 6 22.5 L 6 18 L 7.5 18 L 7.5 22.5 L 21 22.5 L 21 7.5 L 13.5 7.5 Z M 3.75 19.5 L 2.25 19.5 L 2.25 18 L 3.75 18 L 3.75 19.5 Z M 3.75 15.75 L 2.25 15.75 L 2.25 14.25 L 3.75 14.25 L 3.75 15.75 Z M 3.75 12 L 2.25 12 L 2.25 10.5 L 3.75 10.5 L 3.75 12 Z M 3.75 8.25 L 2.25 8.25 L 2.25 6.75 L 3.75 6.75 L 3.75 8.25 Z M 3.75 4.5 L 2.25 4.5 L 2.25 3 L 3.75 3 L 3.75 4.5 Z M 9.75 3 L 11.25 3 L 11.25 4.5 L 9.75 4.5 L 9.75 3 Z M 7.5 15.75 L 6 15.75 L 6 14.25 L 7.5 14.25 L 7.5 15.75 Z M 7.5 12 L 6 12 L 6 10.5 L 7.5 10.5 L 7.5 12 Z M 7.5 8.25 L 6 8.25 L 6 6.75 L 7.5 6.75 L 7.5 8.25 Z M 7.5 4.5 L 6 4.5 L 6 3 L 7.5 3 L 7.5 4.5 Z M 11.25 19.5 L 9.75 19.5 L 9.75 18 L 11.25 18 L 11.25 19.5 Z M 11.25 15.75 L 9.75 15.75 L 9.75 14.25 L 11.25 14.25 L 11.25 15.75 Z M 11.25 12 L 9.75 12 L 9.75 10.5 L 11.25 10.5 L 11.25 12 Z M 11.25 8.25 L 9.75 8.25 L 9.75 6.75 L 11.25 6.75 L 11.25 8.25 Z M 19.5 21 L 13.5 21 L 13.5 19.5 L 15 19.5 L 15 18 L 13.5 18 L 13.5 15.75 L 15 15.75 L 15 14.25 L 13.5 14.25 L 13.5 12 L 15 12 L 15 10.5 L 13.5 10.5 L 13.5 9 L 19.5 9 L 19.5 21 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 1.500 0.750)\"/><path d=\"M 18 18 L 16.5 18 L 16.5 19.5 L 18 19.5 L 18 18 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 1.500 0.750)\"/><path d=\"M 18 14.25 L 16.5 14.25 L 16.5 15.75 L 18 15.75 L 18 14.25 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 1.500 0.750)\"/><path d=\"M 18 10.5 L 16.5 10.5 L 16.5 12 L 18 12 L 18 10.5 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 1.500 0.750)\"/>"
  },
  "Calendar": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 0 19.875 C 0 20.173 0.119 20.46 0.33 20.67 C 0.54 20.881 0.827 21 1.125 21 L 19.875 21 C 20.173 21 20.46 20.881 20.67 20.67 C 20.881 20.46 21 20.173 21 19.875 L 21 6.75 L 0 6.75 L 0 19.875 Z M 15 8.438 C 15 8.388 15.02 8.34 15.055 8.305 C 15.09 8.27 15.138 8.25 15.188 8.25 L 17.063 8.25 C 17.112 8.25 17.16 8.27 17.195 8.305 C 17.23 8.34 17.25 8.388 17.25 8.438 L 17.25 10.313 C 17.25 10.362 17.23 10.41 17.195 10.445 C 17.16 10.48 17.112 10.5 17.063 10.5 L 15.188 10.5 C 15.138 10.5 15.09 10.48 15.055 10.445 C 15.02 10.41 15 10.362 15 10.313 L 15 8.438 Z M 15 12.188 C 15 12.138 15.02 12.09 15.055 12.055 C 15.09 12.02 15.138 12 15.188 12 L 17.063 12 C 17.112 12 17.16 12.02 17.195 12.055 C 17.23 12.09 17.25 12.138 17.25 12.188 L 17.25 14.063 C 17.25 14.112 17.23 14.16 17.195 14.195 C 17.16 14.23 17.112 14.25 17.063 14.25 L 15.188 14.25 C 15.138 14.25 15.09 14.23 15.055 14.195 C 15.02 14.16 15 14.112 15 14.063 L 15 12.188 Z M 11.25 8.438 C 11.25 8.388 11.27 8.34 11.305 8.305 C 11.34 8.27 11.388 8.25 11.438 8.25 L 13.313 8.25 C 13.362 8.25 13.41 8.27 13.445 8.305 C 13.48 8.34 13.5 8.388 13.5 8.438 L 13.5 10.313 C 13.5 10.362 13.48 10.41 13.445 10.445 C 13.41 10.48 13.362 10.5 13.313 10.5 L 11.438 10.5 C 11.388 10.5 11.34 10.48 11.305 10.445 C 11.27 10.41 11.25 10.362 11.25 10.313 L 11.25 8.438 Z M 11.25 12.188 C 11.25 12.138 11.27 12.09 11.305 12.055 C 11.34 12.02 11.388 12 11.438 12 L 13.313 12 C 13.362 12 13.41 12.02 13.445 12.055 C 13.48 12.09 13.5 12.138 13.5 12.188 L 13.5 14.063 C 13.5 14.112 13.48 14.16 13.445 14.195 C 13.41 14.23 13.362 14.25 13.313 14.25 L 11.438 14.25 C 11.388 14.25 11.34 14.23 11.305 14.195 C 11.27 14.16 11.25 14.112 11.25 14.063 L 11.25 12.188 Z M 11.25 15.938 C 11.25 15.888 11.27 15.84 11.305 15.805 C 11.34 15.77 11.388 15.75 11.438 15.75 L 13.313 15.75 C 13.362 15.75 13.41 15.77 13.445 15.805 C 13.48 15.84 13.5 15.888 13.5 15.938 L 13.5 17.813 C 13.5 17.862 13.48 17.91 13.445 17.945 C 13.41 17.98 13.362 18 13.313 18 L 11.438 18 C 11.388 18 11.34 17.98 11.305 17.945 C 11.27 17.91 11.25 17.862 11.25 17.813 L 11.25 15.938 Z M 7.5 12.188 C 7.5 12.138 7.52 12.09 7.555 12.055 C 7.59 12.02 7.638 12 7.688 12 L 9.563 12 C 9.612 12 9.66 12.02 9.695 12.055 C 9.73 12.09 9.75 12.138 9.75 12.188 L 9.75 14.063 C 9.75 14.112 9.73 14.16 9.695 14.195 C 9.66 14.23 9.612 14.25 9.563 14.25 L 7.688 14.25 C 7.638 14.25 7.59 14.23 7.555 14.195 C 7.52 14.16 7.5 14.112 7.5 14.063 L 7.5 12.188 Z M 7.5 15.938 C 7.5 15.888 7.52 15.84 7.555 15.805 C 7.59 15.77 7.638 15.75 7.688 15.75 L 9.563 15.75 C 9.612 15.75 9.66 15.77 9.695 15.805 C 9.73 15.84 9.75 15.888 9.75 15.938 L 9.75 17.813 C 9.75 17.862 9.73 17.91 9.695 17.945 C 9.66 17.98 9.612 18 9.563 18 L 7.688 18 C 7.638 18 7.59 17.98 7.555 17.945 C 7.52 17.91 7.5 17.862 7.5 17.813 L 7.5 15.938 Z M 3.75 12.188 C 3.75 12.138 3.77 12.09 3.805 12.055 C 3.84 12.02 3.888 12 3.938 12 L 5.813 12 C 5.862 12 5.91 12.02 5.945 12.055 C 5.98 12.09 6 12.138 6 12.188 L 6 14.063 C 6 14.112 5.98 14.16 5.945 14.195 C 5.91 14.23 5.862 14.25 5.813 14.25 L 3.938 14.25 C 3.888 14.25 3.84 14.23 3.805 14.195 C 3.77 14.16 3.75 14.112 3.75 14.063 L 3.75 12.188 Z M 3.75 15.938 C 3.75 15.888 3.77 15.84 3.805 15.805 C 3.84 15.77 3.888 15.75 3.938 15.75 L 5.813 15.75 C 5.862 15.75 5.91 15.77 5.945 15.805 C 5.98 15.84 6 15.888 6 15.938 L 6 17.813 C 6 17.862 5.98 17.91 5.945 17.945 C 5.91 17.98 5.862 18 5.813 18 L 3.938 18 C 3.888 18 3.84 17.98 3.805 17.945 C 3.77 17.91 3.75 17.862 3.75 17.813 L 3.75 15.938 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 1.500 1.500)\"/><path d=\"M 19.875 1.5 L 17.254 1.5 L 17.254 0 L 15.004 0 L 15.004 1.5 L 5.996 1.5 L 5.996 0 L 3.746 0 L 3.746 1.5 L 1.125 1.5 C 0.978 1.499 0.832 1.527 0.696 1.582 C 0.559 1.638 0.435 1.719 0.331 1.823 C 0.226 1.927 0.143 2.05 0.086 2.186 C 0.029 2.321 0 2.467 0 2.614 L 0 5.25 L 21 5.25 L 21 2.614 C 21 2.467 20.971 2.321 20.914 2.186 C 20.857 2.05 20.774 1.927 20.669 1.823 C 20.565 1.719 20.441 1.638 20.304 1.582 C 20.168 1.527 20.022 1.499 19.875 1.5 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 1.500 1.500)\"/>"
  },
  "Call": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 20.95 15.85 C 20.706 15.589 19.842 14.819 18.254 13.799 C 16.654 12.771 15.474 12.13 15.135 11.98 C 15.106 11.967 15.073 11.962 15.04 11.966 C 15.008 11.97 14.977 11.983 14.952 12.003 C 14.407 12.428 13.489 13.209 13.439 13.251 C 13.122 13.524 13.122 13.524 12.862 13.439 C 12.404 13.289 10.983 12.534 9.744 11.293 C 8.506 10.052 7.712 8.595 7.562 8.138 C 7.477 7.878 7.477 7.878 7.75 7.56 C 7.792 7.51 8.573 6.593 8.999 6.048 C 9.019 6.022 9.032 5.992 9.036 5.959 C 9.04 5.927 9.035 5.894 9.022 5.864 C 8.872 5.525 8.231 4.346 7.202 2.746 C 6.181 1.158 5.412 0.295 5.151 0.05 C 5.127 0.027 5.098 0.012 5.065 0.004 C 5.033 -0.003 5 -0.001 4.969 0.009 C 4.058 0.322 3.179 0.722 2.344 1.202 C 1.538 1.671 0.775 2.209 0.063 2.812 C 0.038 2.833 0.02 2.861 0.009 2.892 C -0.001 2.923 -0.003 2.956 0.004 2.988 C 0.102 3.444 0.57 5.35 2.024 7.99 C 3.506 10.684 4.534 12.065 6.711 14.235 C 8.888 16.405 10.312 17.494 13.01 18.977 C 15.65 20.43 17.557 20.898 18.012 20.995 C 18.044 21.002 18.077 21.001 18.108 20.99 C 18.139 20.98 18.167 20.961 18.188 20.936 C 18.791 20.225 19.329 19.462 19.798 18.656 C 20.278 17.821 20.677 16.942 20.991 16.031 C 21.001 16 21.002 15.967 20.995 15.935 C 20.988 15.903 20.973 15.874 20.95 15.85 L 20.95 15.85 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 1.501 1.501)\"/>"
  },
  "CaretDown": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 0 0 L 9 10.5 L 18 0 L 0 0 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 3 6.750)\"/>"
  },
  "CaretUp": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 18 10.5 L 9 0 L 0 10.5 L 18 10.5 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 3 6.750)\"/>"
  },
  "Checkmark": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 17.914 1.358 L 6.009 14.964 L 0 8.955 L 1.458 7.497 L 5.908 11.947 L 16.361 0 L 17.914 1.358 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 3.042 4.544)\"/>"
  },
  "CheckmarkCircle": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 9.75 0 C 4.374 0 0 4.374 0 9.75 C 0 15.126 4.374 19.5 9.75 19.5 C 15.126 19.5 19.5 15.126 19.5 9.75 C 19.5 4.374 15.126 0 9.75 0 Z M 7.969 14.643 L 4.191 10.444 L 5.306 9.441 L 7.931 12.357 L 14.156 4.943 L 15.307 5.906 L 7.969 14.643 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 2.250 2.250)\"/>"
  },
  "ChevronBack": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 9.932 1.591 L 3.182 8.341 L 9.932 15.091 L 8.341 16.682 L 0 8.341 L 8.341 0 L 9.932 1.591 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 7.034 3.659)\"/>"
  },
  "ChevronForward": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 1.591 0 L 9.932 8.341 L 1.591 16.682 L 0 15.091 L 6.75 8.341 L 0 1.591 L 1.591 0 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 7.034 3.659)\"/>"
  },
  "Close": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 13.5 1.57 L 11.93 0 L 6.75 5.18 L 1.57 0 L 0 1.57 L 5.18 6.75 L 0 11.93 L 1.57 13.5 L 6.75 8.32 L 11.93 13.5 L 13.5 11.93 L 8.32 6.75 L 13.5 1.57 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 5.250 5.250)\"/>"
  },
  "CloudDownload": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 22.158 7.383 C 21.419 6.914 20.46 6.596 19.411 6.467 C 19.1 4.634 18.276 3.067 17.008 1.908 C 15.663 0.677 13.885 0 12 0 C 10.343 0 8.813 0.519 7.576 1.5 C 6.638 2.247 5.907 3.222 5.453 4.332 C 4.016 4.535 2.782 5.017 1.858 5.738 C 0.642 6.695 0 8.042 0 9.638 C 0 12.797 2.621 15 6.375 15 L 11.25 15 L 11.25 8.25 L 12.75 8.25 L 12.75 15 L 18.563 15 C 21.968 15 24 13.395 24 10.706 C 24 9.298 23.363 8.148 22.158 7.383 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 0 1.500)\"/><path d=\"M 11.25 18.16 L 8.999 15.891 L 7.939 16.969 L 12 21 L 16.061 16.969 L 15.001 15.891 L 12.75 18.16 L 12.75 15 L 11.25 15 L 11.25 18.16 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 0 1.500)\"/>"
  },
  "CloudUpload": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 22.203 7.604 C 21.427 7.027 20.436 6.631 19.413 6.479 C 19.103 4.642 18.278 3.072 17.008 1.911 C 15.663 0.678 13.885 0 12 0 C 10.343 0 8.813 0.519 7.576 1.502 C 6.637 2.25 5.906 3.226 5.452 4.338 C 4.049 4.553 2.775 5.12 1.824 5.957 C 0.631 7.01 0 8.412 0 10.013 C 0 11.631 0.679 13.106 1.912 14.173 C 3.09 15.19 4.675 15.75 6.375 15.75 L 11.25 15.75 L 11.25 8.561 L 9 10.811 L 7.939 9.75 L 12 5.69 L 16.061 9.75 L 15 10.811 L 12.75 8.561 L 12.75 15.75 L 18.563 15.75 C 20.032 15.75 21.371 15.337 22.334 14.589 C 23.424 13.74 24 12.526 24 11.081 C 24 9.678 23.378 8.475 22.203 7.604 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 0 2.240)\"/><path d=\"M 12.75 15.75 L 11.25 15.75 L 11.25 19.519 L 12.75 19.519 L 12.75 15.75 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 0 2.240)\"/>"
  },
  "DocumentText": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 9 0.454 L 9 7.313 C 9 7.362 9.02 7.41 9.055 7.445 C 9.09 7.48 9.138 7.5 9.188 7.5 L 16.046 7.5 C 16.064 7.5 16.082 7.495 16.098 7.484 C 16.113 7.474 16.125 7.459 16.132 7.442 C 16.14 7.425 16.141 7.406 16.138 7.388 C 16.134 7.37 16.125 7.353 16.112 7.34 L 9.16 0.388 C 9.147 0.375 9.13 0.366 9.112 0.362 C 9.094 0.359 9.075 0.36 9.058 0.368 C 9.041 0.375 9.026 0.387 9.016 0.402 C 9.005 0.418 9 0.436 9 0.454 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 3.750 1.500)\"/><path d=\"M 7.875 9 C 7.776 9 7.68 8.96 7.61 8.89 C 7.54 8.82 7.5 8.724 7.5 8.625 L 7.5 0 L 0.563 0 C 0.413 0 0.27 0.059 0.165 0.165 C 0.059 0.27 0 0.413 0 0.563 L 0 20.438 C 0 20.587 0.059 20.73 0.165 20.835 C 0.27 20.941 0.413 21 0.563 21 L 15.938 21 C 16.087 21 16.23 20.941 16.335 20.835 C 16.441 20.73 16.5 20.587 16.5 20.438 L 16.5 9 L 7.875 9 Z M 12.75 16.5 L 3.75 16.5 L 3.75 15 L 12.75 15 L 12.75 16.5 Z M 12.75 12.75 L 3.75 12.75 L 3.75 11.25 L 12.75 11.25 L 12.75 12.75 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 3.750 1.500)\"/>"
  },
  "EllipsisHorizontal": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 9.75 4.5 C 10.993 4.5 12 3.493 12 2.25 C 12 1.007 10.993 0 9.75 0 C 8.507 0 7.5 1.007 7.5 2.25 C 7.5 3.493 8.507 4.5 9.75 4.5 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 2.250 9.750)\"/><path d=\"M 17.25 4.5 C 18.493 4.5 19.5 3.493 19.5 2.25 C 19.5 1.007 18.493 0 17.25 0 C 16.007 0 15 1.007 15 2.25 C 15 3.493 16.007 4.5 17.25 4.5 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 2.250 9.750)\"/><path d=\"M 2.25 4.5 C 3.493 4.5 4.5 3.493 4.5 2.25 C 4.5 1.007 3.493 0 2.25 0 C 1.007 0 0 1.007 0 2.25 C 0 3.493 1.007 4.5 2.25 4.5 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 2.250 9.750)\"/>"
  },
  "Eye": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 11.25 10.5 C 12.907 10.5 14.25 9.157 14.25 7.5 C 14.25 5.843 12.907 4.5 11.25 4.5 C 9.593 4.5 8.25 5.843 8.25 7.5 C 8.25 9.157 9.593 10.5 11.25 10.5 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 0.750 4.500)\"/><path d=\"M 17.757 2.118 C 15.708 0.712 13.515 0 11.239 0 C 9.191 0 7.194 0.609 5.305 1.804 C 3.399 3.011 1.531 5.203 0 7.5 C 1.238 9.563 2.932 11.683 4.697 12.899 C 6.721 14.293 8.922 15 11.239 15 C 13.536 15 15.732 14.294 17.768 12.9 C 19.561 11.672 21.268 9.554 22.5 7.5 C 21.263 5.464 19.552 3.349 17.757 2.118 Z M 11.25 12 C 10.36 12 9.49 11.736 8.75 11.242 C 8.01 10.747 7.433 10.044 7.093 9.222 C 6.752 8.4 6.663 7.495 6.836 6.622 C 7.01 5.749 7.439 4.947 8.068 4.318 C 8.697 3.689 9.499 3.26 10.372 3.086 C 11.245 2.913 12.15 3.002 12.972 3.343 C 13.794 3.683 14.497 4.26 14.992 5 C 15.486 5.74 15.75 6.61 15.75 7.5 C 15.749 8.693 15.274 9.837 14.43 10.68 C 13.587 11.524 12.443 11.999 11.25 12 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 0.750 4.500)\"/>"
  },
  "Flag": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 1.781 21 L 0 21 L 0 1.189 L 0.22 0.97 C 0.382 0.808 1.349 0 4.5 0 C 6.244 0 8.195 0.69 9.916 1.298 C 11.302 1.787 12.612 2.25 13.5 2.25 C 15.508 2.25 16.909 1.582 16.922 1.575 L 18 1.053 L 18 13.214 L 17.586 13.421 C 17.518 13.453 15.9 14.25 13.5 14.25 C 12.368 14.25 10.951 13.915 9.45 13.56 C 7.764 13.162 6.02 12.75 4.5 12.75 C 2.772 12.75 2.168 13.012 1.781 13.177 L 1.781 21 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 3 1.500)\"/>"
  },
  "Flash": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 16.5 9 L 9.75 9 L 11.25 0 L 0 13.5 L 6.75 13.5 L 5.25 22.5 L 16.5 9 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 3.750 0.750)\"/>"
  },
  "Floor": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 0 0 L 15.563 0 L 15.563 4.219 L 0 4.219 L 0 0 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 0 1.453) matrix(1 0 0 1 8.438 0)\"/><path d=\"M 0 0 L 12.703 0 L 12.703 4.219 L 0 4.219 L 0 0 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 0 1.453) matrix(1 0 0 1 5.625 5.625)\"/><path d=\"M 0 0 L 12.703 0 L 12.703 4.219 L 0 4.219 L 0 0 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 0 1.453) matrix(1 0 0 1 2.813 11.250)\"/><path d=\"M 0 0 L 12.703 0 L 12.703 4.219 L 0 4.219 L 0 0 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 0 1.453) matrix(1 0 0 1 0 16.875)\"/><path d=\"M 5.625 0 L 9.891 0 L 9.891 5.625 L 9.891 11.25 L 9.891 15.469 L 0 15.469 L 0 11.25 L 2.813 11.25 L 2.813 5.625 L 5.625 5.625 L 5.625 0 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 0 1.453) matrix(1 0 0 1 14.109 5.625)\"/>"
  },
  "Grid": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 9.75 9.75 L 0 9.75 L 0 0 L 9.75 0 L 9.75 9.75 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 1.500 1.500)\"/><path d=\"M 21 9.75 L 11.25 9.75 L 11.25 0 L 21 0 L 21 9.75 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 1.500 1.500)\"/><path d=\"M 9.75 21 L 0 21 L 0 11.25 L 9.75 11.25 L 9.75 21 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 1.500 1.500)\"/><path d=\"M 21 21 L 11.25 21 L 11.25 11.25 L 21 11.25 L 21 21 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 1.500 1.500)\"/>"
  },
  "Home": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 19.5 6.691 L 19.5 0.75 L 15.75 0.75 L 15.75 3.49 L 12 0 L 0 11.25 L 3 11.25 L 3 21 L 9.75 21 L 9.75 13.5 L 14.25 13.5 L 14.25 21 L 21 21 L 21 11.25 L 24 11.25 L 19.5 6.691 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 0 1.500)\"/>"
  },
  "Image": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 19.875 0 L 1.125 0 C 0.827 0 0.54 0.119 0.33 0.33 C 0.119 0.54 0 0.827 0 1.125 L 0 16.875 C 0 17.173 0.119 17.46 0.33 17.67 C 0.54 17.881 0.827 18 1.125 18 L 19.875 18 C 20.173 18 20.46 17.881 20.67 17.67 C 20.881 17.46 21 17.173 21 16.875 L 21 1.125 C 21 0.827 20.881 0.54 20.67 0.33 C 20.46 0.119 20.173 0 19.875 0 Z M 14.045 3.009 C 14.505 2.967 14.968 3.068 15.369 3.298 C 15.77 3.528 16.091 3.876 16.287 4.295 C 16.484 4.714 16.546 5.183 16.466 5.638 C 16.386 6.094 16.168 6.514 15.841 6.841 C 15.514 7.168 15.094 7.386 14.638 7.466 C 14.183 7.546 13.714 7.484 13.295 7.287 C 12.876 7.091 12.528 6.77 12.298 6.369 C 12.068 5.968 11.967 5.505 12.009 5.045 C 12.057 4.521 12.287 4.031 12.659 3.659 C 13.031 3.287 13.521 3.057 14.045 3.009 L 14.045 3.009 Z M 2.063 16.5 C 1.913 16.5 1.77 16.441 1.665 16.335 C 1.559 16.23 1.5 16.087 1.5 15.938 L 1.5 11.83 L 7.53 6.469 L 12.075 11.004 L 6.58 16.5 L 2.063 16.5 Z M 19.5 15.938 C 19.5 16.087 19.441 16.23 19.335 16.335 C 19.23 16.441 19.087 16.5 18.938 16.5 L 8.701 16.5 L 15.711 9.491 L 19.5 12.649 L 19.5 15.938 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 1.500 3)\"/>"
  },
  "InformationCircle": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 9.375 0 C 4.206 0 0 4.206 0 9.375 C 0 14.544 4.206 18.75 9.375 18.75 C 14.544 18.75 18.75 14.544 18.75 9.375 C 18.75 4.206 14.544 0 9.375 0 Z M 9.375 3.844 C 9.616 3.844 9.852 3.915 10.052 4.049 C 10.253 4.183 10.409 4.373 10.501 4.596 C 10.593 4.819 10.617 5.064 10.57 5.3 C 10.523 5.537 10.407 5.754 10.237 5.924 C 10.066 6.095 9.849 6.211 9.613 6.258 C 9.376 6.305 9.131 6.281 8.909 6.188 C 8.686 6.096 8.496 5.94 8.362 5.74 C 8.228 5.539 8.156 5.304 8.156 5.063 C 8.156 4.739 8.285 4.429 8.513 4.201 C 8.742 3.972 9.052 3.844 9.375 3.844 L 9.375 3.844 Z M 12.375 14.438 L 6.75 14.438 L 6.75 12.938 L 8.813 12.938 L 8.813 8.813 L 7.313 8.813 L 7.313 7.313 L 10.313 7.313 L 10.313 12.938 L 12.375 12.938 L 12.375 14.438 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 2.625 2.625)\"/>"
  },
  "Link": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 5.625 2.25 C 4.73 2.25 3.871 2.606 3.239 3.239 C 2.606 3.871 2.25 4.73 2.25 5.625 C 2.25 6.52 2.606 7.379 3.239 8.011 C 3.871 8.644 4.73 9 5.625 9 L 9.406 9 L 9.406 11.25 L 5.625 11.25 C 4.133 11.25 2.702 10.657 1.648 9.602 C 0.593 8.548 0 7.117 0 5.625 C 0 4.133 0.593 2.702 1.648 1.648 C 2.702 0.593 4.133 0 5.625 0 L 9.347 0 L 9.347 2.25 L 5.625 2.25 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 1.125 6.375)\"/><path d=\"M 12.403 0 L 16.125 0 C 17.617 0 19.048 0.593 20.102 1.648 C 21.157 2.702 21.75 4.133 21.75 5.625 C 21.75 7.117 21.157 8.548 20.102 9.602 C 19.048 10.657 17.617 11.25 16.125 11.25 L 12.344 11.25 L 12.344 9 L 16.125 9 C 17.02 9 17.879 8.644 18.511 8.011 C 19.144 7.379 19.5 6.52 19.5 5.625 C 19.5 4.73 19.144 3.871 18.511 3.239 C 17.879 2.606 17.02 2.25 16.125 2.25 L 12.403 2.25 L 12.403 0 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 1.125 6.375)\"/><path d=\"M 5.675 4.5 L 16.169 4.5 L 16.169 6.75 L 5.675 6.75 L 5.675 4.5 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 1.125 6.375)\"/>"
  },
  "List": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 19.5 2.625 L 4.5 2.625 L 4.5 0.375 L 19.5 0.375 L 19.5 2.625 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 2.250 5.250)\"/><path d=\"M 19.5 7.875 L 4.5 7.875 L 4.5 5.625 L 19.5 5.625 L 19.5 7.875 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 2.250 5.250)\"/><path d=\"M 19.5 13.125 L 4.5 13.125 L 4.5 10.875 L 19.5 10.875 L 19.5 13.125 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 2.250 5.250)\"/><path d=\"M 0 0.75 C 0 0.336 0.336 0 0.75 0 L 2.25 0 C 2.664 0 3 0.336 3 0.75 L 3 2.25 C 3 2.664 2.664 3 2.25 3 L 0.75 3 C 0.336 3 0 2.664 0 2.25 L 0 0.75 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 2.250 5.250)\"/><path d=\"M 0 6 C 0 5.586 0.336 5.25 0.75 5.25 L 2.25 5.25 C 2.664 5.25 3 5.586 3 6 L 3 7.5 C 3 7.914 2.664 8.25 2.25 8.25 L 0.75 8.25 C 0.336 8.25 0 7.914 0 7.5 L 0 6 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 2.250 5.250)\"/><path d=\"M 0 11.25 C 0 10.836 0.336 10.5 0.75 10.5 L 2.25 10.5 C 2.664 10.5 3 10.836 3 11.25 L 3 12.75 C 3 13.164 2.664 13.5 2.25 13.5 L 0.75 13.5 C 0.336 13.5 0 13.164 0 12.75 L 0 11.25 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 2.250 5.250)\"/>"
  },
  "Menu": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 0 12 L 18 12 L 18 10 L 0 10 L 0 12 Z M 0 7 L 18 7 L 18 5 L 0 5 L 0 7 Z M 0 0 L 0 2 L 18 2 L 18 0 L 0 0 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 3 6)\"/>"
  },
  "Notifications": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 9 21 C 9.729 20.999 10.443 20.786 11.053 20.387 C 11.663 19.987 12.144 19.418 12.436 18.75 L 5.564 18.75 C 5.856 19.418 6.337 19.987 6.947 20.387 C 7.557 20.786 8.271 20.999 9 21 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 3 1.500)\"/><path d=\"M 15.75 12 L 15.75 9.163 C 15.75 5.859 14.468 2.982 11.25 2.25 L 10.875 0 L 7.125 0 L 6.75 2.25 C 3.521 2.982 2.25 5.848 2.25 9.163 L 2.25 12 L 0 15 L 0 17.25 L 18 17.25 L 18 15 L 15.75 12 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 3 1.500)\"/>"
  },
  "Pencil": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 2.578 19.5 L 0 19.5 L 0 16.922 L 14.538 2.348 L 17.152 4.963 L 2.578 19.5 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 2.250 2.250)\"/><path d=\"M 17.706 4.406 L 15.094 1.794 L 16.578 0.357 C 16.807 0.127 17.159 0 17.484 0 C 17.645 0 17.804 0.031 17.952 0.092 C 18.1 0.154 18.235 0.244 18.348 0.357 L 19.145 1.154 C 19.258 1.267 19.347 1.401 19.408 1.549 C 19.469 1.697 19.501 1.856 19.5 2.016 C 19.5 2.344 19.373 2.693 19.143 2.923 L 17.706 4.406 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 2.250 2.250)\"/>"
  },
  "Person": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 9.75 10.5 C 10.788 10.5 11.803 10.192 12.667 9.615 C 13.53 9.038 14.203 8.218 14.6 7.259 C 14.998 6.3 15.102 5.244 14.899 4.226 C 14.697 3.207 14.197 2.272 13.462 1.538 C 12.728 0.803 11.793 0.303 10.774 0.101 C 9.756 -0.102 8.7 0.002 7.741 0.4 C 6.782 0.797 5.962 1.47 5.385 2.333 C 4.808 3.197 4.5 4.212 4.5 5.25 C 4.5 6.642 5.053 7.978 6.038 8.962 C 7.022 9.947 8.358 10.5 9.75 10.5 Z M 9.75 12 C 6.496 12 0 14.01 0 18 L 0 21 L 19.5 21 L 19.5 18 C 19.5 14.01 13.004 12 9.75 12 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 2.250 1.500)\"/>"
  },
  "Print": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 16.5 2.25 L 16.5 0.375 C 16.5 0.276 16.46 0.18 16.39 0.11 C 16.32 0.04 16.224 0 16.125 0 L 3.375 0 C 3.276 0 3.18 0.04 3.11 0.11 C 3.04 0.18 3 0.276 3 0.375 L 3 2.25\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 2.250 2.250)\"/><path d=\"M 16.875 3 L 2.625 3 C 1.929 3 1.261 3.277 0.769 3.769 C 0.277 4.261 0 4.929 0 5.625 L 0 15.375 C 0 15.474 0.04 15.57 0.11 15.64 C 0.18 15.71 0.276 15.75 0.375 15.75 L 3 15.75 L 3 19.125 C 3 19.224 3.04 19.32 3.11 19.39 C 3.18 19.46 3.276 19.5 3.375 19.5 L 16.125 19.5 C 16.224 19.5 16.32 19.46 16.39 19.39 C 16.46 19.32 16.5 19.224 16.5 19.125 L 16.5 15.75 L 19.125 15.75 C 19.224 15.75 19.32 15.71 19.39 15.64 C 19.46 15.57 19.5 15.474 19.5 15.375 L 19.5 5.625 C 19.5 4.929 19.223 4.261 18.731 3.769 C 18.239 3.277 17.571 3 16.875 3 Z M 14.625 17.438 C 14.625 17.487 14.605 17.535 14.57 17.57 C 14.535 17.605 14.487 17.625 14.438 17.625 L 5.063 17.625 C 5.013 17.625 4.965 17.605 4.93 17.57 C 4.895 17.535 4.875 17.487 4.875 17.438 L 4.875 10.313 C 4.875 10.263 4.895 10.215 4.93 10.18 C 4.965 10.145 5.013 10.125 5.063 10.125 L 14.438 10.125 C 14.487 10.125 14.535 10.145 14.57 10.18 C 14.605 10.215 14.625 10.263 14.625 10.313 L 14.625 17.438 Z M 16.219 7.496 C 15.989 7.515 15.76 7.462 15.561 7.346 C 15.362 7.23 15.204 7.056 15.107 6.847 C 15.011 6.638 14.981 6.404 15.021 6.178 C 15.061 5.951 15.17 5.742 15.333 5.579 C 15.496 5.417 15.705 5.308 15.931 5.267 C 16.158 5.227 16.391 5.257 16.6 5.354 C 16.809 5.45 16.984 5.608 17.1 5.807 C 17.216 6.006 17.268 6.236 17.25 6.465 C 17.229 6.731 17.113 6.981 16.924 7.17 C 16.735 7.359 16.485 7.475 16.219 7.496 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 2.250 2.250)\"/>"
  },
  "Receipt": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 20.25 0.75 L 18.75 0 L 17.25 0.75 L 15.75 0 L 14.25 0.75 L 12.75 0 L 11.25 0.75 L 9.75 0 L 8.25 0.75 L 6 0 L 6 12.002 L 16.5 12.002 L 16.5 18.375 C 16.5 19.825 18.05 21 19.5 21 L 20.063 21 C 21.512 21 22.5 19.825 22.5 18.375 L 22.5 0 L 20.25 0.75 Z M 12.023 9.75 L 12 8.25 L 19.477 8.25 L 19.5 9.75 L 12.023 9.75 Z M 9.023 6 L 9 4.5 L 19.477 4.5 L 19.5 6 L 9.023 6 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 0.750 1.500)\"/><path d=\"M 15 18.375 L 15 13.5 L 0 13.5 L 0 15 C 0 17.37 0.271 18.357 0.678 19.108 C 1.368 20.381 2.618 21 4.5 21 L 16.5 21 C 16.5 21 15 20.063 15 18.375 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 0.750 1.500)\"/>"
  },
  "RemoveCircle": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 9.75 0 C 4.374 0 0 4.374 0 9.75 C 0 15.126 4.374 19.5 9.75 19.5 C 15.126 19.5 19.5 15.126 19.5 9.75 C 19.5 4.374 15.126 0 9.75 0 Z M 14.25 10.5 L 5.25 10.5 L 5.25 9 L 14.25 9 L 14.25 10.5 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 2.250 2.250)\"/>"
  },
  "ReorderThree": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 0 3.75 L 16.5 3.75 L 16.5 5.813 L 0 5.813 L 0 3.75 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 3.750 7.219)\"/><path d=\"M 0 0 L 16.5 0 L 16.5 2.063 L 0 2.063 L 0 0 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 3.750 7.219)\"/><path d=\"M 0 7.5 L 16.5 7.5 L 16.5 9.563 L 0 9.563 L 0 7.5 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 3.750 7.219)\"/>"
  },
  "Search": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 19.5 17.813 L 13.684 11.995 C 14.621 10.707 15.125 9.155 15.124 7.562 C 15.124 3.392 11.731 0 7.562 0 C 3.392 0 0 3.392 0 7.562 C 0 11.731 3.392 15.124 7.562 15.124 C 9.155 15.125 10.707 14.621 11.995 13.684 L 17.813 19.5 L 19.5 17.813 Z M 7.562 12.735 C 6.539 12.736 5.538 12.432 4.687 11.864 C 3.836 11.295 3.173 10.487 2.781 9.542 C 2.39 8.596 2.287 7.556 2.487 6.552 C 2.686 5.548 3.179 4.626 3.903 3.903 C 4.626 3.179 5.548 2.686 6.552 2.487 C 7.556 2.287 8.596 2.39 9.542 2.781 C 10.487 3.173 11.295 3.836 11.864 4.687 C 12.432 5.538 12.736 6.539 12.735 7.562 C 12.734 8.934 12.188 10.248 11.218 11.218 C 10.248 12.188 8.934 12.734 7.562 12.735 L 7.562 12.735 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 2.250 2.250)\"/>"
  },
  "Sorting": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 0 0 L 24 0 L 24 24 L 0 24 L 0 0 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 8 5) matrix(1 0 0 1 0 6)\"/><path d=\"M 0 0 L 3 3.5 L 6 0 L 0 0 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 8 5) matrix(1 0 0 1 0 6) matrix(1 0 0 1 1 2.250)\"/><path d=\"M 0 0 L 24 0 L 24 24 L 0 24 L 0 0 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 8 5)\"/><path d=\"M 6 3.5 L 3 0 L 0 3.5 L 6 3.5 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 8 5) matrix(1 0 0 1 1 2.250)\"/>"
  },
  "SortingDown": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 12 2.118 L 0 2.118 L 0 0 L 12 0 L 12 2.118 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 9 6)\"/><path d=\"M 12 7.059 L 0 7.059 L 0 4.941 L 12 4.941 L 12 7.059 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 9 6)\"/><path d=\"M 12 12 L 0 12 L 0 9.882 L 12 9.882 L 12 12 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 9 6)\"/><path d=\"M 4.348 0 L 4.348 10.963 L 6.844 8.554 L 7.432 9.312 L 3.734 12.934 L 0 9.312 L 0.588 8.554 L 3.084 10.963 L 3.084 0 L 4.348 0 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 1 5.566)\"/>"
  },
  "SortingUp": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 12 2.118 L 0 2.118 L 0 0 L 12 0 L 12 2.118 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 11 6)\"/><path d=\"M 12 7.059 L 0 7.059 L 0 4.941 L 12 4.941 L 12 7.059 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 11 6)\"/><path d=\"M 12 12 L 0 12 L 0 9.882 L 12 9.882 L 12 12 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 11 6)\"/><path d=\"M 4.348 0 L 4.348 10.963 L 6.844 8.554 L 7.432 9.312 L 3.734 12.934 L 0 9.312 L 0.588 8.554 L 3.084 10.963 L 3.084 0 L 4.348 0 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(-1 0 0 -1 10.432 18.500)\"/>"
  },
  "StatsChart": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 3.75 22.5 L 0 22.5 L 0 13.5 L 3.75 13.5 L 3.75 22.5 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 2.250 0.750)\"/><path d=\"M 14.25 22.5 L 10.5 22.5 L 10.5 9 L 14.25 9 L 14.25 22.5 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 2.250 0.750)\"/><path d=\"M 19.5 22.5 L 15.75 22.5 L 15.75 3.75 L 19.5 3.75 L 19.5 22.5 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 2.250 0.750)\"/><path d=\"M 9 22.5 L 5.25 22.5 L 5.25 0 L 9 0 L 9 22.5 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 2.250 0.750)\"/>"
  },
  "SwapVertical": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 15.311 0 L 21.621 6.311 L 20.561 7.371 L 16.061 2.871 L 16.061 16.811 L 14.561 16.811 L 14.561 2.871 L 10.061 7.371 L 9 6.311 L 15.311 0 Z M 7.061 0.311 L 7.061 14.25 L 11.561 9.75 L 12.621 10.811 L 6.311 17.121 L 0 10.811 L 1.061 9.75 L 5.561 14.25 L 5.561 0.311 L 7.061 0.311 Z\" fill=\"currentColor\" fill-rule=\"evenodd\" transform=\"matrix(1 0 0 1 1.189 3.439)\"/>"
  },
  "Toggle": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 17.25 0 L 6.75 0 C 4.96 0 3.243 0.711 1.977 1.977 C 0.711 3.243 0 4.96 0 6.75 C 0 8.54 0.711 10.257 1.977 11.523 C 3.243 12.789 4.96 13.5 6.75 13.5 L 17.25 13.5 C 19.04 13.5 20.757 12.789 22.023 11.523 C 23.289 10.257 24 8.54 24 6.75 C 24 4.96 23.289 3.243 22.023 1.977 C 20.757 0.711 19.04 0 17.25 0 Z M 17.25 10.781 C 16.453 10.781 15.673 10.545 15.01 10.102 C 14.347 9.659 13.831 9.029 13.526 8.293 C 13.22 7.556 13.141 6.746 13.296 5.964 C 13.452 5.182 13.836 4.463 14.399 3.899 C 14.963 3.336 15.682 2.952 16.464 2.796 C 17.246 2.641 18.056 2.72 18.793 3.026 C 19.529 3.331 20.159 3.847 20.602 4.51 C 21.045 5.173 21.281 5.953 21.281 6.75 C 21.282 7.28 21.178 7.804 20.976 8.294 C 20.774 8.783 20.477 9.228 20.102 9.602 C 19.728 9.977 19.283 10.274 18.794 10.476 C 18.304 10.678 17.78 10.782 17.25 10.781 L 17.25 10.781 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 0 5.250)\"/>"
  },
  "Trash": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 17.979 3 L 12.75 3 L 12.75 0.75 C 12.75 0.551 12.671 0.36 12.53 0.22 C 12.39 0.079 12.199 0 12 0 L 6 0 C 5.801 0 5.61 0.079 5.47 0.22 C 5.329 0.36 5.25 0.551 5.25 0.75 L 5.25 3 L 0.021 3 L 0 4.875 L 1.547 4.875 L 2.489 19.594 C 2.512 19.974 2.68 20.332 2.958 20.593 C 3.236 20.854 3.603 21 3.984 21 L 14.016 21 C 14.397 21 14.764 20.855 15.042 20.594 C 15.32 20.333 15.488 19.976 15.512 19.596 L 16.453 4.875 L 18 4.875 L 17.979 3 Z M 5.25 18 L 4.828 6 L 6.375 6 L 6.797 18 L 5.25 18 Z M 9.75 18 L 8.25 18 L 8.25 6 L 9.75 6 L 9.75 18 Z M 10.875 3 L 7.125 3 L 7.125 1.688 C 7.125 1.638 7.145 1.59 7.18 1.555 C 7.215 1.52 7.263 1.5 7.313 1.5 L 10.688 1.5 C 10.737 1.5 10.785 1.52 10.82 1.555 C 10.855 1.59 10.875 1.638 10.875 1.688 L 10.875 3 Z M 12.75 18 L 11.203 18 L 11.625 6 L 13.172 6 L 12.75 18 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 3 1.500)\"/>"
  },
  "UAEFlag": {
    viewBox: "0 0 24 24",
    body: ""
  },
  "Water": {
    viewBox: "0 0 24 24",
    body: "<path d=\"M 6.75 0 C 6.75 0 0 7.42 0 12.67 C 0 16.812 2.608 19.42 6.75 19.42 C 10.892 19.42 13.5 16.812 13.5 12.67 C 13.5 7.42 6.75 0 6.75 0 Z M 7.5 16.983 L 7.5 15.858 C 8.246 15.857 8.961 15.56 9.488 15.033 C 10.015 14.506 10.312 13.791 10.313 13.045 L 11.438 13.045 C 11.436 14.089 11.021 15.09 10.283 15.828 C 9.545 16.566 8.544 16.982 7.5 16.983 L 7.5 16.983 Z\" fill=\"currentColor\" fill-rule=\"nonzero\" transform=\"matrix(1 0 0 1 5.250 2.058)\"/>"
  }
};
Object.assign(__ds_scope, { icons, __ds_default_components_icons_icon_data_12stud1: icons });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/icons/icon-data.js", error: String((e && e.message) || e) }); }

// components/icons/Icon.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function Icon({
  name,
  size,
  ...rest
}) {
  const d = __ds_scope.icons[name];
  if (!d) return null;
  return /*#__PURE__*/React.createElement("svg", _extends({
    width: size,
    height: size,
    viewBox: d.viewBox,
    fill: "none"
    // body strings are emitter-controlled <path> markup — geometry,
    // numeric fills and transforms only; no .fig-authored text reaches them.
    ,
    dangerouslySetInnerHTML: {
      __html: d.body
    }
  }, rest));
}
Object.assign(__ds_scope, { Icon, __ds_default_components_icons_Icon_fio49a: Icon });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/icons/Icon.jsx", error: String((e && e.message) || e) }); }

// components/actions/Button.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Warba primary action button.
 * Variants: primary (camel fill), secondary (navy fill),
 * outline (camel border), ghost (text only), danger (red fill).
 */
function Button({
  children,
  variant = "primary",
  size = "md",
  icon,
  // IconName, leading
  iconAfter,
  // IconName, trailing
  iconOnly = false,
  block = false,
  loading = false,
  disabled = false,
  dir,
  style,
  ...rest
}) {
  const sizes = {
    sm: {
      height: 36,
      fontSize: "var(--fs-body-sm)",
      padding: "0 14px",
      gap: 6,
      icon: 16
    },
    md: {
      height: 44,
      fontSize: "var(--fs-body)",
      padding: "0 20px",
      gap: 8,
      icon: 18
    },
    lg: {
      height: 52,
      fontSize: "var(--fs-body-lg)",
      padding: "0 28px",
      gap: 10,
      icon: 20
    }
  };
  const s = sizes[size] || sizes.md;
  const palette = {
    primary: {
      bg: "var(--accent)",
      color: "var(--text-on-accent)",
      border: "transparent",
      hover: "var(--accent-hover)",
      press: "var(--accent-press)"
    },
    secondary: {
      bg: "var(--surface-inverse)",
      color: "var(--text-on-inverse)",
      border: "transparent",
      hover: "#2A2D38",
      press: "#34374200"
    },
    outline: {
      bg: "transparent",
      color: "var(--accent)",
      border: "var(--accent)",
      hover: "var(--accent-soft)",
      press: "var(--accent-soft)"
    },
    ghost: {
      bg: "transparent",
      color: "var(--text-strong)",
      border: "transparent",
      hover: "var(--surface-sunken)",
      press: "var(--surface-sunken)"
    },
    danger: {
      bg: "var(--error)",
      color: "#fff",
      border: "transparent",
      hover: "#C4291D",
      press: "#A82217"
    }
  };
  const p = palette[variant] || palette.primary;
  const base = {
    display: block ? "flex" : "inline-flex",
    width: block ? "100%" : undefined,
    alignItems: "center",
    justifyContent: "center",
    gap: s.gap,
    height: s.height,
    padding: iconOnly ? 0 : s.padding,
    width: iconOnly ? s.height : block ? "100%" : undefined,
    fontFamily: "var(--font-sans)",
    fontWeight: "var(--weight-bold)",
    fontSize: s.fontSize,
    lineHeight: 1,
    letterSpacing: "0.01em",
    color: p.color,
    background: p.bg,
    border: `var(--border-width-strong) solid ${p.border}`,
    borderRadius: "var(--radius-sm)",
    cursor: disabled || loading ? "not-allowed" : "pointer",
    opacity: disabled ? 0.5 : 1,
    transition: "background var(--duration) var(--ease-standard), box-shadow var(--duration) var(--ease-standard), transform var(--duration-fast) var(--ease-standard)",
    whiteSpace: "nowrap",
    userSelect: "none",
    WebkitTapHighlightColor: "transparent",
    ...style
  };
  const onEnter = e => {
    if (!disabled && !loading) e.currentTarget.style.background = p.hover === "var(--accent-soft)" || p.hover === "var(--surface-sunken)" ? p.hover : p.hover;
  };
  const onLeave = e => {
    if (!disabled && !loading) e.currentTarget.style.background = p.bg;
  };
  const onDown = e => {
    if (!disabled && !loading) {
      e.currentTarget.style.background = p.press;
      e.currentTarget.style.transform = "translateY(1px)";
    }
  };
  const onUp = e => {
    if (!disabled && !loading) {
      e.currentTarget.style.background = p.hover;
      e.currentTarget.style.transform = "none";
    }
  };
  return /*#__PURE__*/React.createElement("button", _extends({
    type: "button",
    dir: dir,
    disabled: disabled || loading,
    style: base,
    onMouseEnter: onEnter,
    onMouseLeave: onLeave,
    onMouseDown: onDown,
    onMouseUp: onUp
  }, rest), loading && /*#__PURE__*/React.createElement(Spinner, {
    size: s.icon
  }), !loading && icon && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: icon,
    size: s.icon,
    style: {
      flex: "none"
    }
  }), !iconOnly && children, !loading && iconAfter && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: iconAfter,
    size: s.icon,
    style: {
      flex: "none"
    }
  }), iconOnly && !loading && icon == null && children);
}
function Spinner({
  size = 18
}) {
  return /*#__PURE__*/React.createElement("span", {
    style: {
      width: size,
      height: size,
      flex: "none",
      border: "2px solid currentColor",
      borderTopColor: "transparent",
      borderRadius: "50%",
      display: "inline-block",
      animation: "wb-spin 0.7s linear infinite"
    }
  });
}
Object.assign(__ds_scope, { Button, __ds_default_components_actions_Button_8qpwqe: Button });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/actions/Button.jsx", error: String((e && e.message) || e) }); }

// components/actions/IconButton.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Icon-only button for toolbars, table rows, nav.
 * Variants: ghost (default), soft (tinted), solid (camel), outline.
 */
function IconButton({
  name,
  variant = "ghost",
  size = "md",
  label,
  disabled = false,
  active = false,
  style,
  ...rest
}) {
  const sizes = {
    sm: 32,
    md: 40,
    lg: 48
  };
  const box = sizes[size] || sizes.md;
  const iconSize = Math.round(box * 0.5);
  const palette = {
    ghost: {
      bg: "transparent",
      color: "var(--text-muted)",
      hover: "var(--surface-sunken)",
      hoverColor: "var(--text-strong)"
    },
    soft: {
      bg: "var(--surface-sunken)",
      color: "var(--text-strong)",
      hover: "var(--accent-soft)",
      hoverColor: "var(--accent-press)"
    },
    solid: {
      bg: "var(--accent)",
      color: "var(--text-on-accent)",
      hover: "var(--accent-hover)",
      hoverColor: "var(--text-on-accent)"
    },
    outline: {
      bg: "transparent",
      color: "var(--text-strong)",
      hover: "var(--surface-sunken)",
      hoverColor: "var(--text-strong)",
      border: "var(--border-hairline)"
    }
  };
  const p = palette[variant] || palette.ghost;
  return /*#__PURE__*/React.createElement("button", _extends({
    type: "button",
    "aria-label": label,
    title: label,
    disabled: disabled,
    style: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      width: box,
      height: box,
      flex: "none",
      background: active ? "var(--accent-soft)" : p.bg,
      color: active ? "var(--accent-press)" : p.color,
      border: `var(--border-width) solid ${p.border || "transparent"}`,
      borderRadius: "var(--radius-sm)",
      cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? 0.45 : 1,
      transition: "background var(--duration) var(--ease-standard), color var(--duration) var(--ease-standard)",
      WebkitTapHighlightColor: "transparent",
      ...style
    },
    onMouseEnter: e => {
      if (!disabled) {
        e.currentTarget.style.background = p.hover;
        e.currentTarget.style.color = p.hoverColor;
      }
    },
    onMouseLeave: e => {
      if (!disabled) {
        e.currentTarget.style.background = active ? "var(--accent-soft)" : p.bg;
        e.currentTarget.style.color = active ? "var(--accent-press)" : p.color;
      }
    }
  }, rest), /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: name,
    size: iconSize
  }));
}
Object.assign(__ds_scope, { IconButton, __ds_default_components_actions_IconButton_1gqf9dr: IconButton });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/actions/IconButton.jsx", error: String((e && e.message) || e) }); }

// components/display/Badge.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Status badge / pill. Tones map to Warba semantics:
 * paid→success, overdue→danger, pending→warning, draft→neutral, active→accent.
 * Sharp 2px radius matches the product's filter/badge language.
 */
function Badge({
  children,
  tone = "neutral",
  icon,
  solid = false,
  dot = false,
  style,
  ...rest
}) {
  const tones = {
    neutral: {
      bg: "var(--fill-soft)",
      fg: "var(--text-muted)",
      solidBg: "var(--raisin-60)"
    },
    accent: {
      bg: "var(--accent-soft)",
      fg: "var(--accent-press)",
      solidBg: "var(--accent)"
    },
    success: {
      bg: "var(--success-tint)",
      fg: "#2F7D1B",
      solidBg: "var(--success)"
    },
    warning: {
      bg: "var(--warning-tint)",
      fg: "#9A6A14",
      solidBg: "var(--warning)"
    },
    danger: {
      bg: "var(--error-tint)",
      fg: "#B5271C",
      solidBg: "var(--error)"
    },
    info: {
      bg: "var(--info-tint)",
      fg: "var(--info)",
      solidBg: "var(--info)"
    }
  };
  const t = tones[tone] || tones.neutral;
  return /*#__PURE__*/React.createElement("span", _extends({
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: 5,
      padding: "4px 10px",
      borderRadius: "var(--radius-xs)",
      background: solid ? t.solidBg : t.bg,
      color: solid ? "#fff" : t.fg,
      fontFamily: "var(--font-sans)",
      fontSize: "var(--fs-body-sm)",
      fontWeight: "var(--weight-bold)",
      lineHeight: 1.3,
      whiteSpace: "nowrap",
      ...style
    }
  }, rest), dot && /*#__PURE__*/React.createElement("span", {
    style: {
      width: 7,
      height: 7,
      borderRadius: "50%",
      background: solid ? "#fff" : t.solidBg,
      flex: "none"
    }
  }), icon && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: icon,
    size: 14
  }), children);
}
Object.assign(__ds_scope, { Badge, __ds_default_components_display_Badge_1ieegi: Badge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/Badge.jsx", error: String((e && e.message) || e) }); }

// components/display/EmptyState.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Empty / zero / under-construction state with icon, message and optional action. */
function EmptyState({
  icon = "DocumentText",
  title,
  message,
  action,
  compact = false,
  style,
  ...rest
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      gap: 10,
      padding: compact ? "28px 20px" : "56px 24px",
      fontFamily: "var(--font-sans)",
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement("span", {
    style: {
      width: 64,
      height: 64,
      borderRadius: "var(--radius-lg)",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      background: "var(--surface-sunken)",
      color: "var(--accent)"
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: icon,
    size: 30
  })), title && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: "var(--fs-h4)",
      fontWeight: "var(--weight-bold)",
      color: "var(--text-strong)",
      marginTop: 4
    }
  }, title), message && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: "var(--fs-body-sm)",
      color: "var(--text-muted)",
      maxWidth: 320,
      lineHeight: "var(--lh-normal)"
    }
  }, message), action && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 8
    }
  }, action));
}
Object.assign(__ds_scope, { EmptyState, __ds_default_components_display_EmptyState_10wixvz: EmptyState });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/EmptyState.jsx", error: String((e && e.message) || e) }); }

// components/display/Pagination.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Page navigation — square 32px cells, camel active, prev/next arrows. */
function Pagination({
  page = 1,
  pageCount = 1,
  onChange,
  dir,
  style,
  ...rest
}) {
  const rtl = dir === "rtl";
  const go = p => {
    if (p >= 1 && p <= pageCount && p !== page && onChange) onChange(p);
  };
  const pages = [];
  const add = p => pages.push(p);
  add(1);
  let lo = Math.max(2, page - 1),
    hi = Math.min(pageCount - 1, page + 1);
  if (lo > 2) add("…l");
  for (let p = lo; p <= hi; p++) add(p);
  if (hi < pageCount - 1) add("…r");
  if (pageCount > 1) add(pageCount);
  const cell = active => ({
    minWidth: 32,
    height: 32,
    padding: "0 6px",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "var(--radius-xs)",
    border: "1px solid var(--border-hairline)",
    background: active ? "var(--accent)" : "var(--surface-card)",
    color: active ? "var(--text-on-accent)" : "var(--text-body)",
    fontFamily: "var(--font-sans)",
    fontSize: "var(--fs-body-sm)",
    fontWeight: "var(--weight-bold)",
    cursor: "pointer",
    userSelect: "none"
  });
  const arrow = disabled => ({
    ...cell(false),
    color: disabled ? "var(--raisin-40)" : "var(--text-body)",
    cursor: disabled ? "not-allowed" : "pointer"
  });
  return /*#__PURE__*/React.createElement("div", _extends({
    dir: dir,
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement("span", {
    style: arrow(page <= 1),
    onClick: () => go(page - 1)
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: rtl ? "ChevronForward" : "ChevronBack",
    size: 16
  })), pages.map((p, i) => typeof p === "string" ? /*#__PURE__*/React.createElement("span", {
    key: p + i,
    style: {
      ...cell(false),
      border: "none",
      cursor: "default",
      color: "var(--text-muted)"
    }
  }, "\u2026") : /*#__PURE__*/React.createElement("span", {
    key: p,
    style: cell(p === page),
    onClick: () => go(p)
  }, p)), /*#__PURE__*/React.createElement("span", {
    style: arrow(page >= pageCount),
    onClick: () => go(page + 1)
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: rtl ? "ChevronBack" : "ChevronForward",
    size: 16
  })));
}
Object.assign(__ds_scope, { Pagination, __ds_default_components_display_Pagination_115d70p: Pagination });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/Pagination.jsx", error: String((e && e.message) || e) }); }

// components/display/StatCard.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Dashboard metric tile — big numeral, label, optional icon and delta.
 * Use `accent` to render the navy inverse treatment for a hero stat.
 */
function StatCard({
  label,
  value,
  unit,
  icon,
  delta,
  deltaDir = "up",
  accent = false,
  style,
  ...rest
}) {
  const inverse = accent;
  const deltaColor = deltaDir === "up" ? "var(--success)" : "var(--error)";
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      background: inverse ? "var(--surface-inverse)" : "var(--surface-card)",
      border: `var(--border-width) solid ${inverse ? "transparent" : "var(--border-hairline)"}`,
      borderRadius: "var(--radius-lg)",
      boxShadow: "var(--elevation-card)",
      padding: 20,
      display: "flex",
      flexDirection: "column",
      gap: 14,
      fontFamily: "var(--font-sans)",
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: "var(--fs-caption)",
      fontWeight: "var(--weight-bold)",
      letterSpacing: "var(--ls-overline)",
      textTransform: "uppercase",
      color: inverse ? "var(--camel-60)" : "var(--text-muted)"
    }
  }, label), icon && /*#__PURE__*/React.createElement("span", {
    style: {
      width: 36,
      height: 36,
      borderRadius: "var(--radius-sm)",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      background: inverse ? "rgba(255,255,255,0.08)" : "var(--accent-soft)",
      color: inverse ? "var(--camel-60)" : "var(--accent-press)"
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: icon,
    size: 20
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "baseline",
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 34,
      fontWeight: "var(--weight-heavy)",
      lineHeight: 1,
      letterSpacing: "var(--ls-tight)",
      color: inverse ? "#fff" : "var(--text-strong)"
    }
  }, value), unit && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: "var(--fs-body)",
      fontWeight: "var(--weight-medium)",
      color: inverse ? "var(--camel-60)" : "var(--text-muted)"
    }
  }, unit)), delta != null && /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 4,
      fontSize: "var(--fs-body-sm)",
      fontWeight: "var(--weight-medium)",
      color: deltaColor
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: deltaDir === "up" ? "ArrowUp" : "ArrowDown",
    size: 15
  }), /*#__PURE__*/React.createElement("span", null, delta)));
}
Object.assign(__ds_scope, { StatCard, __ds_default_components_display_StatCard_1s39aut: StatCard });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/StatCard.jsx", error: String((e && e.message) || e) }); }

// components/display/Tag.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Removable filter tag / chip — light fill, hairline, optional close or caret. */
function Tag({
  children,
  onRemove,
  caret = false,
  selected = false,
  style,
  ...rest
}) {
  return /*#__PURE__*/React.createElement("span", _extends({
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: 4,
      padding: "5px 10px",
      borderRadius: "var(--radius-xs)",
      background: selected ? "var(--accent-soft)" : "var(--fill-soft)",
      boxShadow: `inset 0 0 0 1px ${selected ? "var(--camel-40)" : "var(--hairline)"}`,
      color: selected ? "var(--accent-press)" : "var(--text-body)",
      fontFamily: "var(--font-sans)",
      fontSize: "var(--fs-caption)",
      fontWeight: "var(--weight-bold)",
      lineHeight: 1.3,
      whiteSpace: "nowrap",
      cursor: caret || onRemove ? "pointer" : "default",
      ...style
    }
  }, rest), children, caret && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "CaretDown",
    size: 15
  }), onRemove && /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: e => {
      e.stopPropagation();
      onRemove();
    },
    "aria-label": "Remove",
    style: {
      border: "none",
      background: "transparent",
      padding: 0,
      margin: 0,
      display: "flex",
      cursor: "pointer",
      color: "inherit"
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "Close",
    size: 15
  })));
}
Object.assign(__ds_scope, { Tag, __ds_default_components_display_Tag_1fsh53v: Tag });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/Tag.jsx", error: String((e && e.message) || e) }); }

// components/feedback/Alert.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Inline banner — info / success / warning / danger. Optional title, action, dismiss. */
function Alert({
  tone = "info",
  title,
  children,
  icon,
  onClose,
  action,
  style,
  ...rest
}) {
  const tones = {
    info: {
      bg: "var(--info-tint)",
      bar: "var(--info)",
      fg: "var(--info)",
      ic: "InformationCircle"
    },
    success: {
      bg: "var(--success-tint)",
      bar: "var(--success)",
      fg: "#2F7D1B",
      ic: "CheckmarkCircle"
    },
    warning: {
      bg: "var(--warning-tint)",
      bar: "var(--warning)",
      fg: "#9A6A14",
      ic: "Flag"
    },
    danger: {
      bg: "var(--error-tint)",
      bar: "var(--error)",
      fg: "#B5271C",
      ic: "Ban"
    }
  };
  const t = tones[tone] || tones.info;
  return /*#__PURE__*/React.createElement("div", _extends({
    role: "alert",
    style: {
      display: "flex",
      gap: 12,
      padding: "14px 16px",
      background: t.bg,
      borderInlineStart: `3px solid ${t.bar}`,
      borderRadius: "var(--radius-md)",
      fontFamily: "var(--font-sans)",
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: icon || t.ic,
    size: 20,
    style: {
      color: t.bar,
      flex: "none",
      marginTop: 1
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, title && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: "var(--fs-body)",
      fontWeight: "var(--weight-bold)",
      color: "var(--text-strong)",
      marginBottom: children ? 3 : 0
    }
  }, title), children && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: "var(--fs-body-sm)",
      color: "var(--text-body)",
      lineHeight: "var(--lh-normal)"
    }
  }, children), action && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 10
    }
  }, action)), onClose && /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: onClose,
    "aria-label": "Dismiss",
    style: {
      border: "none",
      background: "transparent",
      padding: 0,
      cursor: "pointer",
      color: "var(--text-muted)",
      flex: "none",
      height: 20
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "Close",
    size: 18
  })));
}
Object.assign(__ds_scope, { Alert, __ds_default_components_feedback_Alert_s1ujgm: Alert });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/Alert.jsx", error: String((e && e.message) || e) }); }

// components/feedback/Modal.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Centered modal dialog with scrim, title bar, body and footer actions. */
function Modal({
  open = true,
  title,
  children,
  footer,
  onClose,
  width = 480,
  dir,
  style,
  ...rest
}) {
  if (!open) return null;
  return /*#__PURE__*/React.createElement("div", {
    role: "dialog",
    "aria-modal": "true",
    dir: dir,
    style: {
      position: "fixed",
      inset: 0,
      zIndex: "var(--z-modal)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 20,
      background: "rgba(15,17,23,0.55)",
      backdropFilter: "blur(2px)",
      animation: "wb-fade-in var(--duration) var(--ease-standard)",
      fontFamily: "var(--font-sans)"
    },
    onClick: onClose
  }, /*#__PURE__*/React.createElement("div", _extends({
    onClick: e => e.stopPropagation(),
    style: {
      width,
      maxWidth: "100%",
      maxHeight: "90vh",
      display: "flex",
      flexDirection: "column",
      background: "var(--surface-card)",
      borderRadius: "var(--radius-xl)",
      boxShadow: "var(--elevation-modal)",
      overflow: "hidden",
      animation: "wb-rise var(--duration-slow) var(--ease-out)",
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      padding: "18px 22px",
      borderBottom: "1px solid var(--border-hairline)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: "var(--fs-h4)",
      fontWeight: "var(--weight-bold)",
      color: "var(--text-strong)"
    }
  }, title), onClose && /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: onClose,
    "aria-label": "Close",
    style: {
      border: "none",
      background: "transparent",
      padding: 0,
      cursor: "pointer",
      color: "var(--text-muted)",
      display: "flex"
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "Close",
    size: 20
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 22,
      overflowY: "auto",
      fontSize: "var(--fs-body)",
      color: "var(--text-body)",
      lineHeight: "var(--lh-normal)"
    }
  }, children), footer && /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "flex-end",
      gap: 10,
      padding: "16px 22px",
      borderTop: "1px solid var(--border-hairline)",
      background: "var(--bg-raised)"
    }
  }, footer)));
}
Object.assign(__ds_scope, { Modal, __ds_default_components_feedback_Modal_sadu4b: Modal });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/Modal.jsx", error: String((e && e.message) || e) }); }

// components/feedback/Toast.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Toast notification card. Mount in a fixed corner stack; auto-dismiss is caller-driven. */
function Toast({
  tone = "success",
  title,
  message,
  onClose,
  style,
  ...rest
}) {
  const tones = {
    success: {
      fg: "var(--success)",
      ic: "CheckmarkCircle"
    },
    danger: {
      fg: "var(--error)",
      ic: "Ban"
    },
    warning: {
      fg: "var(--warning)",
      ic: "Flag"
    },
    info: {
      fg: "var(--info)",
      ic: "InformationCircle"
    }
  };
  const t = tones[tone] || tones.success;
  return /*#__PURE__*/React.createElement("div", _extends({
    role: "status",
    style: {
      display: "flex",
      gap: 12,
      alignItems: "flex-start",
      width: 340,
      maxWidth: "90vw",
      padding: "14px 16px",
      background: "var(--surface-card)",
      border: "1px solid var(--border-hairline)",
      borderRadius: "var(--radius-md)",
      boxShadow: "var(--elevation-popover)",
      fontFamily: "var(--font-sans)",
      animation: "wb-toast-in var(--duration-slow) var(--ease-out)",
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement("span", {
    style: {
      width: 32,
      height: 32,
      borderRadius: "var(--radius-sm)",
      flex: "none",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      background: "var(--surface-sunken)",
      color: t.fg
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: t.ic,
    size: 20
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, title && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: "var(--fs-body)",
      fontWeight: "var(--weight-bold)",
      color: "var(--text-strong)"
    }
  }, title), message && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: "var(--fs-body-sm)",
      color: "var(--text-muted)",
      marginTop: 2,
      lineHeight: "var(--lh-normal)"
    }
  }, message)), onClose && /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: onClose,
    "aria-label": "Dismiss",
    style: {
      border: "none",
      background: "transparent",
      padding: 0,
      cursor: "pointer",
      color: "var(--text-muted)",
      flex: "none"
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "Close",
    size: 18
  })));
}
Object.assign(__ds_scope, { Toast, __ds_default_components_feedback_Toast_sfbpi1: Toast });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/Toast.jsx", error: String((e && e.message) || e) }); }

// components/forms/Checkbox.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** 16px checkbox — camel fill + white check when on. */
function Checkbox({
  checked = false,
  onChange,
  label,
  disabled = false,
  id,
  style,
  ...rest
}) {
  const cid = id || (label ? "cb-" + label.replace(/\s+/g, "-").toLowerCase() : undefined);
  return /*#__PURE__*/React.createElement("label", {
    htmlFor: cid,
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: 10,
      cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? 0.5 : 1,
      fontFamily: "var(--font-sans)",
      ...style
    }
  }, /*#__PURE__*/React.createElement("input", _extends({
    id: cid,
    type: "checkbox",
    checked: checked,
    onChange: onChange,
    disabled: disabled
  }, rest, {
    style: {
      position: "absolute",
      opacity: 0,
      width: 0,
      height: 0
    }
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      width: 18,
      height: 18,
      flex: "none",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 4,
      background: checked ? "var(--accent)" : "var(--surface-card)",
      boxShadow: checked ? "none" : "inset 0 0 0 1.5px var(--text-strong)",
      transition: "background var(--duration) var(--ease-standard)"
    }
  }, checked && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "Checkmark",
    size: 13,
    style: {
      color: "var(--text-on-accent)"
    }
  })), label && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: "var(--fs-body)",
      color: "var(--text-body)"
    }
  }, label));
}
Object.assign(__ds_scope, { Checkbox, __ds_default_components_forms_Checkbox_i1jt6f: Checkbox });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Checkbox.jsx", error: String((e && e.message) || e) }); }

// components/forms/Input.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Text input with optional label, helper/error text, and leading/trailing icon.
 * Money inputs (KWD, 3 decimals) and 8-digit Kuwaiti phone numbers are common
 * in Warba products — pass suffix="KD" or prefix accordingly.
 */
function Input({
  label,
  hint,
  error,
  icon,
  prefix,
  suffix,
  size = "md",
  disabled = false,
  required = false,
  id,
  style,
  dir,
  ...rest
}) {
  const [focus, setFocus] = React.useState(false);
  const heights = {
    sm: 36,
    md: 44,
    lg: 52
  };
  const h = heights[size] || heights.md;
  const inputId = id || (label ? "in-" + label.replace(/\s+/g, "-").toLowerCase() : undefined);
  const borderColor = error ? "var(--error)" : focus ? "var(--border-focus)" : "var(--border-hairline)";
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      gap: 6,
      width: "100%",
      fontFamily: "var(--font-sans)",
      ...style
    },
    dir: dir
  }, label && /*#__PURE__*/React.createElement("label", {
    htmlFor: inputId,
    style: {
      fontSize: "var(--fs-body-sm)",
      fontWeight: "var(--weight-medium)",
      color: "var(--text-strong)"
    }
  }, label, required && /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--error)",
      marginInlineStart: 3
    }
  }, "*")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      height: h,
      padding: "0 12px",
      background: disabled ? "var(--surface-sunken)" : "var(--surface-card)",
      border: `var(--border-width) solid ${borderColor}`,
      borderRadius: "var(--radius-sm)",
      boxShadow: focus && !error ? "0 0 0 3px var(--ring-focus)" : "none",
      transition: "border-color var(--duration) var(--ease-standard), box-shadow var(--duration) var(--ease-standard)",
      opacity: disabled ? 0.6 : 1
    }
  }, icon && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: icon,
    size: 18,
    style: {
      color: "var(--text-muted)",
      flex: "none"
    }
  }), prefix && /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--text-muted)",
      fontSize: "var(--fs-body)",
      flex: "none"
    }
  }, prefix), /*#__PURE__*/React.createElement("input", _extends({
    id: inputId,
    disabled: disabled,
    onFocus: e => {
      setFocus(true);
      rest.onFocus && rest.onFocus(e);
    },
    onBlur: e => {
      setFocus(false);
      rest.onBlur && rest.onBlur(e);
    }
  }, rest, {
    style: {
      flex: 1,
      minWidth: 0,
      border: "none",
      outline: "none",
      background: "transparent",
      fontFamily: "var(--font-sans)",
      fontSize: "var(--fs-body)",
      color: "var(--text-body)",
      height: "100%"
    }
  })), suffix && /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--text-muted)",
      fontSize: "var(--fs-body-sm)",
      fontWeight: "var(--weight-medium)",
      flex: "none"
    }
  }, suffix)), (hint || error) && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: "var(--fs-caption)",
      color: error ? "var(--error)" : "var(--text-muted)"
    }
  }, error || hint));
}
Object.assign(__ds_scope, { Input, __ds_default_components_forms_Input_jsghkw: Input });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Input.jsx", error: String((e && e.message) || e) }); }

// components/forms/SearchBox.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Search box with a leading magnifier; used in nav and list toolbars. */
function SearchBox({
  placeholder = "Search…",
  value,
  onChange,
  size = "md",
  onClear,
  style,
  dir,
  ...rest
}) {
  const [focus, setFocus] = React.useState(false);
  const heights = {
    sm: 36,
    md: 44
  };
  const h = heights[size] || heights.md;
  return /*#__PURE__*/React.createElement("div", {
    dir: dir,
    style: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      height: h,
      padding: "0 12px",
      background: "var(--surface-card)",
      border: `var(--border-width) solid ${focus ? "var(--border-focus)" : "var(--border-hairline)"}`,
      borderRadius: "var(--radius-sm)",
      boxShadow: focus ? "0 0 0 3px var(--ring-focus)" : "none",
      transition: "border-color var(--duration) var(--ease-standard), box-shadow var(--duration) var(--ease-standard)",
      fontFamily: "var(--font-sans)",
      minWidth: 200,
      ...style
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "Search",
    size: 18,
    style: {
      color: "var(--text-muted)",
      flex: "none"
    }
  }), /*#__PURE__*/React.createElement("input", _extends({
    value: value,
    onChange: onChange,
    placeholder: placeholder,
    onFocus: () => setFocus(true),
    onBlur: () => setFocus(false)
  }, rest, {
    style: {
      flex: 1,
      minWidth: 0,
      border: "none",
      outline: "none",
      background: "transparent",
      fontFamily: "var(--font-sans)",
      fontSize: "var(--fs-body)",
      color: "var(--text-body)",
      height: "100%"
    }
  })), value && onClear && /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: onClear,
    "aria-label": "Clear",
    style: {
      border: "none",
      background: "transparent",
      padding: 0,
      cursor: "pointer",
      display: "flex",
      color: "var(--text-muted)"
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "Close",
    size: 16
  })));
}
Object.assign(__ds_scope, { SearchBox, __ds_default_components_forms_SearchBox_1moa53j: SearchBox });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/SearchBox.jsx", error: String((e && e.message) || e) }); }

// components/forms/Select.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Native-styled select with a caret and optional label/error. */
function Select({
  label,
  hint,
  error,
  options = [],
  placeholder,
  size = "md",
  disabled = false,
  required = false,
  id,
  value,
  onChange,
  style,
  dir,
  ...rest
}) {
  const [focus, setFocus] = React.useState(false);
  const heights = {
    sm: 36,
    md: 44,
    lg: 52
  };
  const h = heights[size] || heights.md;
  const selId = id || (label ? "sel-" + label.replace(/\s+/g, "-").toLowerCase() : undefined);
  const borderColor = error ? "var(--error)" : focus ? "var(--border-focus)" : "var(--border-hairline)";
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      gap: 6,
      width: "100%",
      fontFamily: "var(--font-sans)",
      ...style
    },
    dir: dir
  }, label && /*#__PURE__*/React.createElement("label", {
    htmlFor: selId,
    style: {
      fontSize: "var(--fs-body-sm)",
      fontWeight: "var(--weight-medium)",
      color: "var(--text-strong)"
    }
  }, label, required && /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--error)",
      marginInlineStart: 3
    }
  }, "*")), /*#__PURE__*/React.createElement("div", {
    style: {
      position: "relative",
      display: "flex",
      alignItems: "center"
    }
  }, /*#__PURE__*/React.createElement("select", _extends({
    id: selId,
    value: value,
    onChange: onChange,
    disabled: disabled,
    onFocus: () => setFocus(true),
    onBlur: () => setFocus(false)
  }, rest, {
    style: {
      appearance: "none",
      WebkitAppearance: "none",
      width: "100%",
      height: h,
      paddingBlock: 0,
      paddingInlineStart: 12,
      paddingInlineEnd: 38,
      background: disabled ? "var(--surface-sunken)" : "var(--surface-card)",
      border: `var(--border-width) solid ${borderColor}`,
      borderRadius: "var(--radius-sm)",
      boxShadow: focus && !error ? "0 0 0 3px var(--ring-focus)" : "none",
      fontFamily: "var(--font-sans)",
      fontSize: "var(--fs-body)",
      color: value ? "var(--text-body)" : "var(--text-muted)",
      cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? 0.6 : 1,
      transition: "border-color var(--duration) var(--ease-standard), box-shadow var(--duration) var(--ease-standard)"
    }
  }), placeholder && /*#__PURE__*/React.createElement("option", {
    value: "",
    disabled: true
  }, placeholder), options.map(o => {
    const opt = typeof o === "string" ? {
      value: o,
      label: o
    } : o;
    return /*#__PURE__*/React.createElement("option", {
      key: opt.value,
      value: opt.value
    }, opt.label);
  })), /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "CaretDown",
    size: 18,
    style: {
      position: "absolute",
      insetInlineEnd: 12,
      color: "var(--text-muted)",
      pointerEvents: "none"
    }
  })), (hint || error) && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: "var(--fs-caption)",
      color: error ? "var(--error)" : "var(--text-muted)"
    }
  }, error || hint));
}
Object.assign(__ds_scope, { Select, __ds_default_components_forms_Select_k3ngq8: Select });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Select.jsx", error: String((e && e.message) || e) }); }

// components/navigation/Breadcrumb.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Breadcrumb trail with chevron separators; last crumb is the current page. */
function Breadcrumb({
  items = [],
  onNavigate,
  dir,
  style,
  ...rest
}) {
  const rtl = dir === "rtl";
  return /*#__PURE__*/React.createElement("nav", _extends({
    dir: dir,
    "aria-label": "Breadcrumb",
    style: {
      display: "flex",
      alignItems: "center",
      gap: 6,
      flexWrap: "wrap",
      fontFamily: "var(--font-sans)",
      ...style
    }
  }, rest), items.map((it, i) => {
    const last = i === items.length - 1;
    return /*#__PURE__*/React.createElement(React.Fragment, {
      key: it.key ?? it.label
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      disabled: last,
      onClick: () => !last && onNavigate && onNavigate(it.key ?? it.label),
      style: {
        border: "none",
        background: "transparent",
        padding: 0,
        cursor: last ? "default" : "pointer",
        fontFamily: "var(--font-sans)",
        fontSize: "var(--fs-body-sm)",
        fontWeight: last ? "var(--weight-bold)" : "var(--weight-medium)",
        color: last ? "var(--text-strong)" : "var(--text-muted)"
      }
    }, it.label), !last && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
      name: rtl ? "ChevronBack" : "ChevronForward",
      size: 15,
      style: {
        color: "var(--text-muted)"
      }
    }));
  }));
}
Object.assign(__ds_scope, { Breadcrumb, __ds_default_components_navigation_Breadcrumb_1j6vgds: Breadcrumb });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/navigation/Breadcrumb.jsx", error: String((e && e.message) || e) }); }

// components/navigation/Tabs.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** Tab bar — underline style (default) or segmented pills. */
function Tabs({
  items = [],
  active,
  onSelect,
  variant = "underline",
  dir,
  style,
  ...rest
}) {
  const isSeg = variant === "segmented";
  return /*#__PURE__*/React.createElement("div", _extends({
    dir: dir,
    role: "tablist",
    style: {
      display: "inline-flex",
      alignItems: "stretch",
      gap: isSeg ? 4 : 6,
      padding: isSeg ? 4 : 0,
      background: isSeg ? "var(--surface-sunken)" : "transparent",
      borderRadius: isSeg ? "var(--radius-md)" : 0,
      borderBottom: isSeg ? "none" : "1px solid var(--border-hairline)",
      fontFamily: "var(--font-sans)",
      ...style
    }
  }, rest), items.map(it => {
    const key = it.key ?? it.label;
    const a = key === active;
    return /*#__PURE__*/React.createElement("button", {
      key: key,
      type: "button",
      role: "tab",
      "aria-selected": a,
      onClick: () => onSelect && onSelect(key),
      style: isSeg ? {
        display: "inline-flex",
        alignItems: "center",
        gap: 7,
        padding: "8px 16px",
        border: "none",
        borderRadius: "var(--radius-sm)",
        cursor: "pointer",
        fontFamily: "var(--font-sans)",
        fontSize: "var(--fs-body-sm)",
        fontWeight: "var(--weight-bold)",
        background: a ? "var(--surface-card)" : "transparent",
        color: a ? "var(--text-strong)" : "var(--text-muted)",
        boxShadow: a ? "var(--shadow-xs)" : "none",
        transition: "all var(--duration) var(--ease-standard)"
      } : {
        display: "inline-flex",
        alignItems: "center",
        gap: 7,
        padding: "12px 4px",
        border: "none",
        background: "transparent",
        cursor: "pointer",
        position: "relative",
        fontFamily: "var(--font-sans)",
        fontSize: "var(--fs-body)",
        fontWeight: a ? "var(--weight-bold)" : "var(--weight-medium)",
        color: a ? "var(--text-strong)" : "var(--text-muted)",
        marginBottom: -1
      }
    }, it.icon && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
      name: it.icon,
      size: 17
    }), it.label, it.count != null && /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 11,
        fontWeight: 700,
        padding: "1px 7px",
        borderRadius: 999,
        background: a ? "var(--accent-soft)" : "var(--fill-soft)",
        color: a ? "var(--accent-press)" : "var(--text-muted)"
      }
    }, it.count), !isSeg && /*#__PURE__*/React.createElement("span", {
      style: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: 2,
        background: a ? "var(--accent)" : "transparent",
        borderRadius: 2
      }
    }));
  }));
}
Object.assign(__ds_scope, { Tabs, __ds_default_components_navigation_Tabs_14bb2wz: Tabs });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/navigation/Tabs.jsx", error: String((e && e.message) || e) }); }

// components/navigation/TopNav.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Desktop application top bar: logo, primary nav, and right-side actions
 * (search, notifications, language toggle, profile). 64px tall, white,
 * hairline underline. Active item carries a camel underline.
 */
function TopNav({
  items = [],
  active,
  onSelect,
  logoBasePath = "assets/logos",
  right,
  lang = "en",
  dir,
  style,
  ...rest
}) {
  return /*#__PURE__*/React.createElement("header", _extends({
    dir: dir,
    style: {
      height: "var(--nav-height)",
      display: "flex",
      alignItems: "center",
      gap: 28,
      padding: "0 var(--gutter)",
      background: "var(--surface-card)",
      borderBottom: "1px solid var(--border-hairline)",
      fontFamily: "var(--font-sans)",
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement(__ds_scope.Logo, {
    variant: "horizontal",
    lang: lang,
    basePath: logoBasePath,
    height: 28,
    style: {
      flex: "none"
    }
  }), /*#__PURE__*/React.createElement("nav", {
    style: {
      display: "flex",
      alignItems: "stretch",
      gap: 4,
      height: "100%",
      flex: 1
    }
  }, items.map(it => {
    const isActive = (it.key ?? it.label) === active;
    return /*#__PURE__*/React.createElement("button", {
      key: it.key ?? it.label,
      type: "button",
      onClick: () => onSelect && onSelect(it.key ?? it.label),
      style: {
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        height: "100%",
        padding: "0 4px",
        border: "none",
        background: "transparent",
        cursor: "pointer",
        fontFamily: "var(--font-sans)",
        fontSize: "var(--fs-body)",
        fontWeight: isActive ? "var(--weight-bold)" : "var(--weight-medium)",
        color: isActive ? "var(--text-strong)" : "var(--text-muted)",
        position: "relative",
        transition: "color var(--duration) var(--ease-standard)"
      },
      onMouseEnter: e => {
        if (!isActive) e.currentTarget.style.color = "var(--text-strong)";
      },
      onMouseLeave: e => {
        if (!isActive) e.currentTarget.style.color = "var(--text-muted)";
      }
    }, it.icon && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
      name: it.icon,
      size: 18
    }), it.label, /*#__PURE__*/React.createElement("span", {
      style: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: -1,
        height: 2,
        background: isActive ? "var(--accent)" : "transparent",
        borderRadius: 2
      }
    }));
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      flex: "none"
    }
  }, right));
}
Object.assign(__ds_scope, { TopNav, __ds_default_components_navigation_TopNav_58r581: TopNav });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/navigation/TopNav.jsx", error: String((e && e.message) || e) }); }

// design_handoff_chat_feature/design/chat-screens.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
// chat-screens.jsx — Warba Chat Feature — Screen Components
// Exports to window: ConversationsScreen, ChatThreadScreen

/* ── Warba DS color tokens ────────────────────────────────── */
const WC = {
  brand: '#1C1F2A',
  accent: '#BD9A5F',
  accentSoft: '#F2EBD8',
  accentMid: '#E5D6AE',
  bg: '#F7F6F2',
  white: '#FFFFFF',
  muted: '#7A7D85',
  hairline: '#E6E2DA',
  success: '#58BB37',
  bgDark: '#0F1117',
  cardDark: '#1C1F2A',
  recvDark: '#2A2D38',
  hairDark: '#3A3D47',
  mutedDark: '#C4BEB6',
  barDark: '#171A22'
};

/* ── Primitives ───────────────────────────────────────────── */
const Ico = ({
  d,
  size = 20,
  c = 'currentColor',
  sw = 1.9
}) => /*#__PURE__*/React.createElement("svg", {
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: c,
  strokeWidth: sw,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  style: {
    display: 'block'
  }
}, /*#__PURE__*/React.createElement("path", {
  d: d
}));
const Av = ({
  t,
  bg = WC.accent,
  sz = 44,
  fs
}) => /*#__PURE__*/React.createElement("div", {
  style: {
    width: sz,
    height: sz,
    borderRadius: '50%',
    background: bg,
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: fs || Math.round(sz * 0.37),
    fontWeight: 600,
    flexShrink: 0,
    letterSpacing: '-0.01em'
  }
}, t);
const RoleChip = ({
  role,
  dark
}) => {
  const M = {
    Tenant: {
      bg: WC.accentSoft,
      c: '#8B6B3D'
    },
    Support: {
      bg: dark ? '#2A2D38' : WC.hairline,
      c: dark ? WC.mutedDark : '#494C56'
    },
    Management: {
      bg: WC.brand,
      c: '#fff'
    },
    Announcement: {
      bg: dark ? 'rgba(189,154,95,0.15)' : '#E8DCC8',
      c: dark ? WC.accent : '#7A5A2A'
    }
  };
  const s = M[role] || M.Support;
  return /*#__PURE__*/React.createElement("span", {
    style: {
      background: s.bg,
      color: s.c,
      fontSize: 9,
      fontWeight: 700,
      letterSpacing: '0.07em',
      padding: '2px 5px',
      borderRadius: 3,
      textTransform: 'uppercase',
      whiteSpace: 'nowrap',
      flexShrink: 0
    }
  }, role);
};
const UnreadBadge = ({
  n
}) => /*#__PURE__*/React.createElement("div", {
  style: {
    background: WC.accent,
    color: '#fff',
    fontSize: 10.5,
    fontWeight: 700,
    minWidth: 19,
    height: 19,
    borderRadius: 10,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0 5px',
    flexShrink: 0
  }
}, n);
const TickMarks = ({
  read
}) => /*#__PURE__*/React.createElement("svg", {
  width: 16,
  height: 10,
  viewBox: "0 0 16 10",
  fill: "none"
}, /*#__PURE__*/React.createElement("polyline", {
  points: "1,5.5 3.5,8 8,2",
  stroke: read ? WC.accentSoft : WC.muted,
  strokeWidth: "1.8",
  strokeLinecap: "round",
  strokeLinejoin: "round"
}), /*#__PURE__*/React.createElement("polyline", {
  points: "4.5,5.5 7,8 11.5,2",
  stroke: read ? WC.accentSoft : WC.muted,
  strokeWidth: "1.8",
  strokeLinecap: "round",
  strokeLinejoin: "round"
}));

/* ── Screen 1: Conversations List ────────────────────────── */
const CONVOS = [{
  id: 'a0',
  i: 'TB',
  bg: '#2A2D38',
  name: 'Tower B Maintenance',
  role: 'Announcement',
  last: 'Scheduled water shutdown Friday 9AM–2PM',
  time: '10:15 AM',
  unread: 0,
  pinned: true
}, {
  id: 'c1',
  i: 'SA',
  bg: '#B05C3A',
  name: 'Sara Al-Rashid',
  role: 'Tenant',
  last: 'My AC unit is still not working, can you check?',
  time: '9:42 AM',
  unread: 3
}, {
  id: 'c2',
  i: 'AH',
  bg: '#3A68B0',
  name: 'Ahmed Hassan',
  role: 'Tenant',
  last: 'When can I expect the repairman to arrive?',
  time: 'Yesterday',
  unread: 1
}, {
  id: 'c3',
  i: 'SP',
  bg: '#3A9B6B',
  name: 'Support #1024',
  role: 'Support',
  last: 'Your ticket has been resolved. Thank you!',
  time: 'Mon'
}, {
  id: 'c4',
  i: 'GU',
  bg: '#767880',
  name: 'General Updates',
  role: 'Management',
  last: 'Q2 maintenance schedule is now available for review',
  time: 'Jun 20'
}];
function FilterTabs({
  dark
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      background: dark ? WC.cardDark : WC.white,
      borderBottom: `1px solid ${dark ? WC.hairDark : WC.hairline}`
    }
  }, ['All', 'Support', 'Announcements'].map((t, i) => /*#__PURE__*/React.createElement("div", {
    key: t,
    style: {
      flex: 1,
      textAlign: 'center',
      padding: '12px 0',
      fontSize: 13,
      fontWeight: i === 0 ? 600 : 400,
      color: i === 0 ? WC.accent : dark ? WC.mutedDark : WC.muted,
      borderBottom: `2px solid ${i === 0 ? WC.accent : 'transparent'}`
    }
  }, t)));
}
function ConvoRow({
  i,
  bg,
  name,
  role,
  last,
  time,
  unread,
  pinned,
  dark
}) {
  const u = unread > 0;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: '11px 16px',
      background: u ? dark ? 'rgba(189,154,95,0.06)' : 'rgba(189,154,95,0.04)' : dark ? WC.cardDark : WC.white,
      borderBottom: `1px solid ${dark ? WC.hairDark : WC.hairline}`
    }
  }, /*#__PURE__*/React.createElement(Av, {
    t: i,
    bg: bg,
    sz: 46
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 5,
      minWidth: 0,
      flex: 1
    }
  }, pinned && /*#__PURE__*/React.createElement("svg", {
    width: 10,
    height: 13,
    viewBox: "0 0 24 24",
    fill: WC.accent,
    style: {
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12 2l1.6 4.8H18l-4 3 1.5 4.7L12 12 8.5 14.5 10 9.8l-4-3h4.4z"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "12",
    y1: "15",
    x2: "12",
    y2: "21",
    stroke: WC.accent,
    strokeWidth: "2.5",
    strokeLinecap: "round"
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 14.5,
      fontWeight: u ? 700 : 500,
      color: dark ? '#fff' : WC.brand,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    }
  }, name)), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11.5,
      color: u ? WC.accent : dark ? WC.mutedDark : WC.muted,
      flexShrink: 0,
      marginLeft: 8
    }
  }, time)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 5,
      minWidth: 0,
      flex: 1
    }
  }, /*#__PURE__*/React.createElement(RoleChip, {
    role: role,
    dark: dark
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: u ? dark ? '#EDEDF0' : WC.brand : dark ? WC.mutedDark : WC.muted,
      fontWeight: u ? 500 : 400,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      flex: 1
    }
  }, last)), u && /*#__PURE__*/React.createElement(UnreadBadge, {
    n: unread
  }))));
}
function ConversationsScreen({
  dark
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      width: '100%',
      height: '100%',
      background: dark ? WC.bgDark : WC.bg,
      display: 'flex',
      flexDirection: 'column',
      fontFamily: 'Poppins, system-ui, sans-serif',
      position: 'relative'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      paddingTop: 58,
      paddingBottom: 13,
      paddingLeft: 16,
      paddingRight: 16,
      background: dark ? WC.barDark : WC.brand,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 21,
      fontWeight: 700,
      color: '#fff',
      letterSpacing: '-0.02em'
    }
  }, "Messages"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 18,
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    d: "M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z",
    size: 22,
    c: "rgba(255,255,255,0.85)"
  }), /*#__PURE__*/React.createElement(Ico, {
    d: "M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z",
    size: 21,
    c: "rgba(255,255,255,0.85)"
  }))), /*#__PURE__*/React.createElement(FilterTabs, {
    dark: dark
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflowY: 'auto'
    }
  }, CONVOS.map(c => /*#__PURE__*/React.createElement(ConvoRow, _extends({
    key: c.id
  }, c, {
    dark: dark
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 34,
      background: dark ? WC.bgDark : WC.bg,
      flexShrink: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 134,
      height: 5,
      borderRadius: 3,
      background: dark ? 'rgba(255,255,255,0.3)' : 'rgba(28,31,42,0.2)'
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: 52,
      right: 18,
      width: 52,
      height: 52,
      borderRadius: 16,
      background: WC.accent,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 4px 18px rgba(189,154,95,0.55)',
      zIndex: 5
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    d: "M12 5v14M5 12h14",
    size: 22,
    c: "#fff",
    sw: 2.5
  })));
}

/* ── Screen 2 & 3: Chat Thread ───────────────────────────── */
const MSGS = [{
  id: 'm1',
  text: "Hello, my AC unit hasn't been working since Monday. Can someone please take a look?",
  sent: false,
  time: '9:35 AM'
}, {
  id: 'm2',
  text: "Hi Sara, I've logged a maintenance request. A technician will visit between 2–4 PM today.",
  sent: true,
  time: '9:37 AM',
  read: true
}, {
  id: 'm3',
  text: "Could you confirm your apartment number for the technician?",
  sent: true,
  time: '9:37 AM',
  delivered: true
}, {
  id: 'm4',
  text: "It's Apartment 14B, Building A. Thank you so much!",
  sent: false,
  time: '9:42 AM'
}];
function ChatAppBar({
  dark
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      paddingTop: 58,
      paddingBottom: 10,
      paddingLeft: 12,
      paddingRight: 14,
      background: dark ? WC.barDark : WC.brand,
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    d: "M15 18l-6-6 6-6",
    size: 22,
    c: "rgba(255,255,255,0.9)"
  }), /*#__PURE__*/React.createElement(Av, {
    t: "SA",
    bg: "#B05C3A",
    sz: 38
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 15,
      fontWeight: 600,
      color: '#fff',
      lineHeight: 1.2
    }
  }, "Sara Al-Rashid"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 4,
      marginTop: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 7,
      height: 7,
      borderRadius: '50%',
      background: WC.success
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11.5,
      color: 'rgba(255,255,255,0.6)'
    }
  }, "Online"))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 16,
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    d: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.15 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.06 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21 16.92z",
    size: 20,
    c: "rgba(255,255,255,0.85)"
  }), /*#__PURE__*/React.createElement(Ico, {
    d: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 8v4M12 16h.01",
    size: 20,
    c: "rgba(255,255,255,0.85)"
  })));
}
function DateSeparator({
  dark
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '14px 20px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 1,
      background: dark ? WC.hairDark : WC.hairline
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      fontWeight: 600,
      color: dark ? WC.mutedDark : WC.muted,
      letterSpacing: '0.07em',
      textTransform: 'uppercase'
    }
  }, "Today"), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 1,
      background: dark ? WC.hairDark : WC.hairline
    }
  }));
}
function AnnouncementBanner({
  dark
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      margin: '10px 14px 4px',
      background: dark ? 'rgba(189,154,95,0.10)' : WC.accentSoft,
      border: `1px solid ${dark ? 'rgba(189,154,95,0.22)' : WC.accentMid}`,
      borderRadius: 14,
      padding: '11px 13px',
      display: 'flex',
      alignItems: 'flex-start',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 34,
      height: 34,
      borderRadius: 10,
      background: WC.accent,
      flexShrink: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement("svg", {
    width: 17,
    height: 17,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "#fff",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("polygon", {
    points: "11 5 6 9 2 9 2 15 6 15 11 19 11 5"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M15.54 8.46a5 5 0 0 1 0 7.07"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M19.07 4.93a10 10 0 0 1 0 14.14"
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      marginBottom: 4
    }
  }, /*#__PURE__*/React.createElement(RoleChip, {
    role: "Announcement",
    dark: dark
  }), /*#__PURE__*/React.createElement("svg", {
    width: 10,
    height: 10,
    viewBox: "0 0 24 24",
    fill: WC.accent
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12 2l1.6 4.8H18l-4 3 1.5 4.7L12 12 8.5 14.5 10 9.8l-4-3h4.4z"
  }))), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 13.5,
      color: dark ? '#EDEDF0' : WC.brand,
      lineHeight: 1.42,
      margin: 0,
      fontWeight: 500
    }
  }, "Tower B \u2014 Water Maintenance Friday, 9AM\u20132PM. Please store water in advance."), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: dark ? WC.mutedDark : WC.muted,
      marginTop: 5,
      display: 'block'
    }
  }, "Building Management \xB7 8:00 AM")));
}
function Bubble({
  text,
  sent,
  time,
  read,
  delivered,
  dark
}) {
  if (sent) return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'flex-end',
      padding: '3px 14px 1px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: '74%'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      background: WC.accent,
      borderRadius: '16px 16px 4px 16px',
      padding: '9px 13px',
      boxShadow: '0 1px 4px rgba(0,0,0,0.15)'
    }
  }, /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 13.5,
      color: '#fff',
      lineHeight: 1.45,
      margin: 0
    }
  }, text)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'flex-end',
      alignItems: 'center',
      gap: 3,
      marginTop: 3,
      paddingRight: 2
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 10.5,
      color: dark ? WC.mutedDark : WC.muted
    }
  }, time), /*#__PURE__*/React.createElement(TickMarks, {
    read: read
  }))));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'flex-start',
      padding: '3px 14px 1px',
      gap: 8,
      alignItems: 'flex-end'
    }
  }, /*#__PURE__*/React.createElement(Av, {
    t: "SA",
    bg: "#B05C3A",
    sz: 28,
    fs: 11
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: '74%'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      background: dark ? WC.recvDark : '#EDECEA',
      borderRadius: '16px 16px 16px 4px',
      padding: '9px 13px',
      boxShadow: dark ? 'none' : '0 1px 3px rgba(0,0,0,0.07)'
    }
  }, /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 13.5,
      color: dark ? '#EDEDF0' : WC.brand,
      lineHeight: 1.45,
      margin: 0
    }
  }, text)), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 10.5,
      color: dark ? WC.mutedDark : WC.muted,
      marginTop: 3,
      display: 'block',
      paddingLeft: 2
    }
  }, time)));
}
function TypingIndicator({
  dark
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'flex-start',
      padding: '5px 14px',
      gap: 8,
      alignItems: 'flex-end'
    }
  }, /*#__PURE__*/React.createElement(Av, {
    t: "SA",
    bg: "#B05C3A",
    sz: 28,
    fs: 11
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      background: dark ? WC.recvDark : '#EDECEA',
      borderRadius: '16px 16px 16px 4px',
      padding: '11px 14px',
      display: 'flex',
      gap: 5,
      alignItems: 'center'
    }
  }, [0, 1, 2].map(i => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      width: 7,
      height: 7,
      borderRadius: '50%',
      background: dark ? WC.mutedDark : WC.muted,
      animation: `wcdot 1.4s ease-in-out ${i * 0.18}s infinite`
    }
  }))));
}
function ChatInputBar({
  dark
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      padding: '9px 12px',
      background: dark ? WC.barDark : WC.white,
      borderTop: `1px solid ${dark ? WC.hairDark : WC.hairline}`
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 37,
      height: 37,
      borderRadius: '50%',
      background: dark ? '#2A2D38' : '#F1F0ED',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    d: "M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48",
    size: 17,
    c: dark ? WC.mutedDark : WC.muted
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 37,
      borderRadius: 19,
      background: dark ? '#2A2D38' : '#F1F0ED',
      display: 'flex',
      alignItems: 'center',
      padding: '0 14px'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13.5,
      color: dark ? '#5A5D68' : WC.muted
    }
  }, "Type a message\u2026")), /*#__PURE__*/React.createElement("div", {
    style: {
      width: 37,
      height: 37,
      borderRadius: '50%',
      background: WC.accent,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      boxShadow: '0 2px 8px rgba(189,154,95,0.4)'
    }
  }, /*#__PURE__*/React.createElement(Ico, {
    d: "M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z",
    size: 17,
    c: "#fff",
    sw: 2.2
  })));
}
function ChatThreadScreen({
  dark
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      width: '100%',
      height: '100%',
      background: dark ? WC.bgDark : WC.bg,
      display: 'flex',
      flexDirection: 'column',
      fontFamily: 'Poppins, system-ui, sans-serif'
    }
  }, /*#__PURE__*/React.createElement("style", null, `@keyframes wcdot{0%,60%,100%{transform:translateY(0);opacity:.4}30%{transform:translateY(-5px);opacity:1}}`), /*#__PURE__*/React.createElement(ChatAppBar, {
    dark: dark
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflowY: 'auto',
      paddingTop: 4,
      paddingBottom: 8
    }
  }, /*#__PURE__*/React.createElement(AnnouncementBanner, {
    dark: dark
  }), /*#__PURE__*/React.createElement(DateSeparator, {
    dark: dark
  }), MSGS.map(m => /*#__PURE__*/React.createElement(Bubble, _extends({
    key: m.id
  }, m, {
    dark: dark
  }))), /*#__PURE__*/React.createElement(TypingIndicator, {
    dark: dark
  })), /*#__PURE__*/React.createElement(ChatInputBar, {
    dark: dark
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 34,
      background: dark ? WC.bgDark : WC.white,
      flexShrink: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 134,
      height: 5,
      borderRadius: 3,
      background: dark ? 'rgba(255,255,255,0.3)' : 'rgba(28,31,42,0.2)'
    }
  })));
}
Object.assign(window, {
  ConversationsScreen,
  ChatThreadScreen
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "design_handoff_chat_feature/design/chat-screens.jsx", error: String((e && e.message) || e) }); }

// ios-frame.jsx
try { (() => {
// @ds-adherence-ignore -- omelette starter scaffold (raw elements/hex/px by design)

/* BEGIN USAGE */
// iOS.jsx — Simplified iOS 26 (Liquid Glass) device frame
// Based on the iOS 26 UI Kit + Figma status bar spec. No assets, no deps.
// Exports (to window): IOSDevice, IOSStatusBar, IOSNavBar, IOSGlassPill, IOSList, IOSListRow, IOSKeyboard
//
// Usage — wrap your screen content in <IOSDevice> to get the bezel, status bar
// and home indicator (props: title, dark, keyboard):
//
//   <IOSDevice title="Settings">
//     ...your screen content...
//   </IOSDevice>
//   <IOSDevice dark title="Search" keyboard>…</IOSDevice>
/* END USAGE */

// ─────────────────────────────────────────────────────────────
// Status bar
// ─────────────────────────────────────────────────────────────
function IOSStatusBar({
  dark = false,
  time = '9:41'
}) {
  const c = dark ? '#fff' : '#000';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 154,
      alignItems: 'center',
      justifyContent: 'center',
      padding: '21px 24px 19px',
      boxSizing: 'border-box',
      position: 'relative',
      zIndex: 20,
      width: '100%'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 22,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: 1.5
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: '-apple-system, "SF Pro", system-ui',
      fontWeight: 590,
      fontSize: 17,
      lineHeight: '22px',
      color: c
    }
  }, time)), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 22,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
      paddingTop: 1,
      paddingRight: 1
    }
  }, /*#__PURE__*/React.createElement("svg", {
    width: "19",
    height: "12",
    viewBox: "0 0 19 12"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "0",
    y: "7.5",
    width: "3.2",
    height: "4.5",
    rx: "0.7",
    fill: c
  }), /*#__PURE__*/React.createElement("rect", {
    x: "4.8",
    y: "5",
    width: "3.2",
    height: "7",
    rx: "0.7",
    fill: c
  }), /*#__PURE__*/React.createElement("rect", {
    x: "9.6",
    y: "2.5",
    width: "3.2",
    height: "9.5",
    rx: "0.7",
    fill: c
  }), /*#__PURE__*/React.createElement("rect", {
    x: "14.4",
    y: "0",
    width: "3.2",
    height: "12",
    rx: "0.7",
    fill: c
  })), /*#__PURE__*/React.createElement("svg", {
    width: "17",
    height: "12",
    viewBox: "0 0 17 12"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M8.5 3.2C10.8 3.2 12.9 4.1 14.4 5.6L15.5 4.5C13.7 2.7 11.2 1.5 8.5 1.5C5.8 1.5 3.3 2.7 1.5 4.5L2.6 5.6C4.1 4.1 6.2 3.2 8.5 3.2Z",
    fill: c
  }), /*#__PURE__*/React.createElement("path", {
    d: "M8.5 6.8C9.9 6.8 11.1 7.3 12 8.2L13.1 7.1C11.8 5.9 10.2 5.1 8.5 5.1C6.8 5.1 5.2 5.9 3.9 7.1L5 8.2C5.9 7.3 7.1 6.8 8.5 6.8Z",
    fill: c
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "8.5",
    cy: "10.5",
    r: "1.5",
    fill: c
  })), /*#__PURE__*/React.createElement("svg", {
    width: "27",
    height: "13",
    viewBox: "0 0 27 13"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "0.5",
    y: "0.5",
    width: "23",
    height: "12",
    rx: "3.5",
    stroke: c,
    strokeOpacity: "0.35",
    fill: "none"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "2",
    y: "2",
    width: "20",
    height: "9",
    rx: "2",
    fill: c
  }), /*#__PURE__*/React.createElement("path", {
    d: "M25 4.5V8.5C25.8 8.2 26.5 7.2 26.5 6.5C26.5 5.8 25.8 4.8 25 4.5Z",
    fill: c,
    fillOpacity: "0.4"
  }))));
}

// ─────────────────────────────────────────────────────────────
// Liquid glass pill — blur + tint + shine
// ─────────────────────────────────────────────────────────────
function IOSGlassPill({
  children,
  dark = false,
  style = {}
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      height: 44,
      minWidth: 44,
      borderRadius: 9999,
      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: dark ? '0 2px 6px rgba(0,0,0,0.35), 0 6px 16px rgba(0,0,0,0.2)' : '0 1px 3px rgba(0,0,0,0.07), 0 3px 10px rgba(0,0,0,0.06)',
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 9999,
      backdropFilter: 'blur(12px) saturate(180%)',
      WebkitBackdropFilter: 'blur(12px) saturate(180%)',
      background: dark ? 'rgba(120,120,128,0.28)' : 'rgba(255,255,255,0.5)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 9999,
      boxShadow: dark ? 'inset 1.5px 1.5px 1px rgba(255,255,255,0.15), inset -1px -1px 1px rgba(255,255,255,0.08)' : 'inset 1.5px 1.5px 1px rgba(255,255,255,0.7), inset -1px -1px 1px rgba(255,255,255,0.4)',
      border: dark ? '0.5px solid rgba(255,255,255,0.15)' : '0.5px solid rgba(0,0,0,0.06)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 1,
      display: 'flex',
      alignItems: 'center',
      padding: '0 4px'
    }
  }, children));
}

// ─────────────────────────────────────────────────────────────
// Navigation bar — glass pills + large title
// ─────────────────────────────────────────────────────────────
function IOSNavBar({
  title = 'Title',
  dark = false,
  trailingIcon = true
}) {
  const muted = dark ? 'rgba(255,255,255,0.6)' : '#404040';
  const text = dark ? '#fff' : '#000';
  const pillIcon = content => /*#__PURE__*/React.createElement(IOSGlassPill, {
    dark: dark
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 36,
      height: 36,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, content));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      paddingTop: 62,
      paddingBottom: 10,
      position: 'relative',
      zIndex: 5
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 16px'
    }
  }, pillIcon(/*#__PURE__*/React.createElement("svg", {
    width: "12",
    height: "20",
    viewBox: "0 0 12 20",
    fill: "none",
    style: {
      marginLeft: -1
    }
  }, /*#__PURE__*/React.createElement("path", {
    d: "M10 2L2 10l8 8",
    stroke: muted,
    strokeWidth: "2.5",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }))), trailingIcon && pillIcon(/*#__PURE__*/React.createElement("svg", {
    width: "22",
    height: "6",
    viewBox: "0 0 22 6"
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "3",
    cy: "3",
    r: "2.5",
    fill: muted
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "11",
    cy: "3",
    r: "2.5",
    fill: muted
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "19",
    cy: "3",
    r: "2.5",
    fill: muted
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '0 16px',
      fontFamily: '-apple-system, system-ui',
      fontSize: 34,
      fontWeight: 700,
      lineHeight: '41px',
      color: text,
      letterSpacing: 0.4
    }
  }, title));
}

// ─────────────────────────────────────────────────────────────
// Grouped list (inset card, r:26) + row (52px)
// ─────────────────────────────────────────────────────────────
function IOSListRow({
  title,
  detail,
  icon,
  chevron = true,
  isLast = false,
  dark = false
}) {
  const text = dark ? '#fff' : '#000';
  const sec = dark ? 'rgba(235,235,245,0.6)' : 'rgba(60,60,67,0.6)';
  const ter = dark ? 'rgba(235,235,245,0.3)' : 'rgba(60,60,67,0.3)';
  const sep = dark ? 'rgba(84,84,88,0.65)' : 'rgba(60,60,67,0.12)';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      minHeight: 52,
      padding: '0 16px',
      position: 'relative',
      fontFamily: '-apple-system, system-ui',
      fontSize: 17,
      letterSpacing: -0.43
    }
  }, icon && /*#__PURE__*/React.createElement("div", {
    style: {
      width: 30,
      height: 30,
      borderRadius: 7,
      background: icon,
      marginRight: 12,
      flexShrink: 0
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      color: text
    }
  }, title), detail && /*#__PURE__*/React.createElement("span", {
    style: {
      color: sec,
      marginRight: 6
    }
  }, detail), chevron && /*#__PURE__*/React.createElement("svg", {
    width: "8",
    height: "14",
    viewBox: "0 0 8 14",
    style: {
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("path", {
    d: "M1 1l6 6-6 6",
    stroke: ter,
    strokeWidth: "2",
    fill: "none",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  })), !isLast && /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      left: icon ? 58 : 16,
      height: 0.5,
      background: sep
    }
  }));
}
function IOSList({
  header,
  children,
  dark = false
}) {
  const hc = dark ? 'rgba(235,235,245,0.6)' : 'rgba(60,60,67,0.6)';
  const bg = dark ? '#1C1C1E' : '#fff';
  return /*#__PURE__*/React.createElement("div", null, header && /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: '-apple-system, system-ui',
      fontSize: 13,
      color: hc,
      textTransform: 'uppercase',
      padding: '8px 36px 6px',
      letterSpacing: -0.08
    }
  }, header), /*#__PURE__*/React.createElement("div", {
    style: {
      background: bg,
      borderRadius: 26,
      margin: '0 16px',
      overflow: 'hidden'
    }
  }, children));
}

// ─────────────────────────────────────────────────────────────
// Device frame
// ─────────────────────────────────────────────────────────────
function IOSDevice({
  children,
  width = 402,
  height = 874,
  dark = false,
  title,
  keyboard = false
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      width,
      height,
      borderRadius: 48,
      overflow: 'hidden',
      position: 'relative',
      background: dark ? '#000' : '#F2F2F7',
      boxShadow: '0 40px 80px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.12)',
      fontFamily: '-apple-system, system-ui, sans-serif',
      WebkitFontSmoothing: 'antialiased'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 11,
      left: '50%',
      transform: 'translateX(-50%)',
      width: 126,
      height: 37,
      borderRadius: 24,
      background: '#000',
      zIndex: 50
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 10
    }
  }, /*#__PURE__*/React.createElement(IOSStatusBar, {
    dark: dark
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      height: '100%',
      display: 'flex',
      flexDirection: 'column'
    }
  }, title !== undefined && /*#__PURE__*/React.createElement(IOSNavBar, {
    title: title,
    dark: dark
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflow: 'auto'
    }
  }, children), keyboard && /*#__PURE__*/React.createElement(IOSKeyboard, {
    dark: dark
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      zIndex: 60,
      height: 34,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-end',
      paddingBottom: 8,
      pointerEvents: 'none'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 139,
      height: 5,
      borderRadius: 100,
      background: dark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.25)'
    }
  })));
}

// ─────────────────────────────────────────────────────────────
// Keyboard — iOS 26 liquid glass
// ─────────────────────────────────────────────────────────────
function IOSKeyboard({
  dark = false
}) {
  const glyph = dark ? 'rgba(255,255,255,0.7)' : '#595959';
  const sugg = dark ? 'rgba(255,255,255,0.6)' : '#333';
  const keyBg = dark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.85)';

  // special-key icons
  const icons = {
    shift: /*#__PURE__*/React.createElement("svg", {
      width: "19",
      height: "17",
      viewBox: "0 0 19 17"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M9.5 1L1 9.5h4.5V16h8V9.5H18L9.5 1z",
      fill: glyph
    })),
    del: /*#__PURE__*/React.createElement("svg", {
      width: "23",
      height: "17",
      viewBox: "0 0 23 17"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M7 1h13a2 2 0 012 2v11a2 2 0 01-2 2H7l-6-7.5L7 1z",
      fill: "none",
      stroke: glyph,
      strokeWidth: "1.6",
      strokeLinejoin: "round"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M10 5l7 7M17 5l-7 7",
      stroke: glyph,
      strokeWidth: "1.6",
      strokeLinecap: "round"
    })),
    ret: /*#__PURE__*/React.createElement("svg", {
      width: "20",
      height: "14",
      viewBox: "0 0 20 14"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M18 1v6H4m0 0l4-4M4 7l4 4",
      fill: "none",
      stroke: "#fff",
      strokeWidth: "1.8",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    }))
  };
  const key = (content, {
    w,
    flex,
    ret,
    fs = 25,
    k
  } = {}) => /*#__PURE__*/React.createElement("div", {
    key: k,
    style: {
      height: 42,
      borderRadius: 8.5,
      flex: flex ? 1 : undefined,
      width: w,
      minWidth: 0,
      background: ret ? '#08f' : keyBg,
      boxShadow: '0 1px 0 rgba(0,0,0,0.075)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: '-apple-system, "SF Compact", system-ui',
      fontSize: fs,
      fontWeight: 458,
      color: ret ? '#fff' : glyph
    }
  }, content);
  const row = (keys, pad = 0) => /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6.5,
      justifyContent: 'center',
      padding: `0 ${pad}px`
    }
  }, keys.map(l => key(l, {
    flex: true,
    k: l
  })));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 15,
      borderRadius: 27,
      overflow: 'hidden',
      padding: '11px 0 2px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      boxShadow: dark ? '0 -2px 20px rgba(0,0,0,0.09)' : '0 -1px 6px rgba(0,0,0,0.018), 0 -3px 20px rgba(0,0,0,0.012)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 27,
      backdropFilter: 'blur(12px) saturate(180%)',
      WebkitBackdropFilter: 'blur(12px) saturate(180%)',
      background: dark ? 'rgba(120,120,128,0.14)' : 'rgba(255,255,255,0.25)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 27,
      boxShadow: dark ? 'inset 1.5px 1.5px 1px rgba(255,255,255,0.15)' : 'inset 1.5px 1.5px 1px rgba(255,255,255,0.7), inset -1px -1px 1px rgba(255,255,255,0.4)',
      border: dark ? '0.5px solid rgba(255,255,255,0.15)' : '0.5px solid rgba(0,0,0,0.06)',
      pointerEvents: 'none'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 20,
      alignItems: 'center',
      padding: '8px 22px 13px',
      width: '100%',
      boxSizing: 'border-box',
      position: 'relative'
    }
  }, ['"The"', 'the', 'to'].map((w, i) => /*#__PURE__*/React.createElement(React.Fragment, {
    key: i
  }, i > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      width: 1,
      height: 25,
      background: '#ccc',
      opacity: 0.3
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      textAlign: 'center',
      fontFamily: '-apple-system, system-ui',
      fontSize: 17,
      color: sugg,
      letterSpacing: -0.43,
      lineHeight: '22px'
    }
  }, w)))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 13,
      padding: '0 6.5px',
      width: '100%',
      boxSizing: 'border-box',
      position: 'relative'
    }
  }, row(['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p']), row(['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'], 20), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 14.25,
      alignItems: 'center'
    }
  }, key(icons.shift, {
    w: 45,
    k: 'shift'
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6.5,
      flex: 1
    }
  }, ['z', 'x', 'c', 'v', 'b', 'n', 'm'].map(l => key(l, {
    flex: true,
    k: l
  }))), key(icons.del, {
    w: 45,
    k: 'del'
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6,
      alignItems: 'center'
    }
  }, key('ABC', {
    w: 92.25,
    fs: 18,
    k: 'abc'
  }), key('', {
    flex: true,
    k: 'space'
  }), key(icons.ret, {
    w: 92.25,
    ret: true,
    k: 'ret'
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 56,
      width: '100%',
      position: 'relative'
    }
  }));
}
Object.assign(window, {
  IOSDevice,
  IOSStatusBar,
  IOSNavBar,
  IOSGlassPill,
  IOSList,
  IOSListRow,
  IOSKeyboard
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ios-frame.jsx", error: String((e && e.message) || e) }); }

// tweaks-panel.jsx
try { (() => {
// @ds-adherence-ignore -- omelette starter scaffold (raw elements/hex/px by design)

/* BEGIN USAGE */
// tweaks-panel.jsx
// Reusable Tweaks shell + form-control helpers.
// Exports (to window): useTweaks, TweaksPanel, TweakSection, TweakRow, TweakSlider,
//   TweakToggle, TweakRadio, TweakSelect, TweakText, TweakNumber, TweakColor, TweakButton.
//
// Owns the host protocol (listens for __activate_edit_mode / __deactivate_edit_mode,
// posts __edit_mode_available / __edit_mode_set_keys / __edit_mode_dismissed) so
// individual prototypes don't re-roll it. Ships a consistent set of controls so you
// don't hand-draw <input type="range">, segmented radios, steppers, etc.
//
// Usage (in an HTML file that loads React + Babel):
//
//   const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
//     "primaryColor": "#D97757",
//     "palette": ["#D97757", "#29261b", "#f6f4ef"],
//     "fontSize": 16,
//     "density": "regular",
//     "dark": false
//   }/*EDITMODE-END*/;
//
//   function App() {
//     const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
//     return (
//       <div style={{ fontSize: t.fontSize, color: t.primaryColor }}>
//         Hello
//         <TweaksPanel>
//           <TweakSection label="Typography" />
//           <TweakSlider label="Font size" value={t.fontSize} min={10} max={32} unit="px"
//                        onChange={(v) => setTweak('fontSize', v)} />
//           <TweakRadio  label="Density" value={t.density}
//                        options={['compact', 'regular', 'comfy']}
//                        onChange={(v) => setTweak('density', v)} />
//           <TweakSection label="Theme" />
//           <TweakColor  label="Primary" value={t.primaryColor}
//                        options={['#D97757', '#2A6FDB', '#1F8A5B', '#7A5AE0']}
//                        onChange={(v) => setTweak('primaryColor', v)} />
//           <TweakColor  label="Palette" value={t.palette}
//                        options={[['#D97757', '#29261b', '#f6f4ef'],
//                                  ['#475569', '#0f172a', '#f1f5f9']]}
//                        onChange={(v) => setTweak('palette', v)} />
//           <TweakToggle label="Dark mode" value={t.dark}
//                        onChange={(v) => setTweak('dark', v)} />
//         </TweaksPanel>
//       </div>
//     );
//   }
//
// TweakRadio is the segmented control for 2–3 short options (auto-falls-back to
// TweakSelect past ~16/~10 chars per label); reach for TweakSelect directly when
// options are many or long. For color tweaks always curate 3-4 options rather than
// a free picker; an option can also be a whole 2–5 color palette (the stored value
// is the array). The Tweak* controls are a floor, not a ceiling — build custom
// controls inside the panel if a tweak calls for UI they don't cover.
/* END USAGE */
// ─────────────────────────────────────────────────────────────────────────────

const __TWEAKS_STYLE = `
  .twk-panel{position:fixed;right:16px;bottom:16px;z-index:2147483646;width:280px;
    max-height:calc(100vh - 32px);display:flex;flex-direction:column;
    transform:scale(var(--dc-inv-zoom,1));transform-origin:bottom right;
    background:rgba(250,249,247,.78);color:#29261b;
    -webkit-backdrop-filter:blur(24px) saturate(160%);backdrop-filter:blur(24px) saturate(160%);
    border:.5px solid rgba(255,255,255,.6);border-radius:14px;
    box-shadow:0 1px 0 rgba(255,255,255,.5) inset,0 12px 40px rgba(0,0,0,.18);
    font:11.5px/1.4 ui-sans-serif,system-ui,-apple-system,sans-serif;overflow:hidden}
  .twk-hd{display:flex;align-items:center;justify-content:space-between;
    padding:10px 8px 10px 14px;cursor:move;user-select:none}
  .twk-hd b{font-size:12px;font-weight:600;letter-spacing:.01em}
  .twk-x{appearance:none;border:0;background:transparent;color:rgba(41,38,27,.55);
    width:22px;height:22px;border-radius:6px;cursor:default;font-size:13px;line-height:1}
  .twk-x:hover{background:rgba(0,0,0,.06);color:#29261b}
  .twk-body{padding:2px 14px 14px;display:flex;flex-direction:column;gap:10px;
    overflow-y:auto;overflow-x:hidden;min-height:0;
    scrollbar-width:thin;scrollbar-color:rgba(0,0,0,.15) transparent}
  .twk-body::-webkit-scrollbar{width:8px}
  .twk-body::-webkit-scrollbar-track{background:transparent;margin:2px}
  .twk-body::-webkit-scrollbar-thumb{background:rgba(0,0,0,.15);border-radius:4px;
    border:2px solid transparent;background-clip:content-box}
  .twk-body::-webkit-scrollbar-thumb:hover{background:rgba(0,0,0,.25);
    border:2px solid transparent;background-clip:content-box}
  .twk-row{display:flex;flex-direction:column;gap:5px}
  .twk-row-h{flex-direction:row;align-items:center;justify-content:space-between;gap:10px}
  .twk-lbl{display:flex;justify-content:space-between;align-items:baseline;
    color:rgba(41,38,27,.72)}
  .twk-lbl>span:first-child{font-weight:500}
  .twk-val{color:rgba(41,38,27,.5);font-variant-numeric:tabular-nums}

  .twk-sect{font-size:10px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;
    color:rgba(41,38,27,.45);padding:10px 0 0}
  .twk-sect:first-child{padding-top:0}

  .twk-field{appearance:none;box-sizing:border-box;width:100%;min-width:0;height:26px;padding:0 8px;
    border:.5px solid rgba(0,0,0,.1);border-radius:7px;
    background:rgba(255,255,255,.6);color:inherit;font:inherit;outline:none}
  .twk-field:focus{border-color:rgba(0,0,0,.25);background:rgba(255,255,255,.85)}
  select.twk-field{padding-right:22px;
    background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'><path fill='rgba(0,0,0,.5)' d='M0 0h10L5 6z'/></svg>");
    background-repeat:no-repeat;background-position:right 8px center}

  .twk-slider{appearance:none;-webkit-appearance:none;width:100%;height:4px;margin:6px 0;
    border-radius:999px;background:rgba(0,0,0,.12);outline:none}
  .twk-slider::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;
    width:14px;height:14px;border-radius:50%;background:#fff;
    border:.5px solid rgba(0,0,0,.12);box-shadow:0 1px 3px rgba(0,0,0,.2);cursor:default}
  .twk-slider::-moz-range-thumb{width:14px;height:14px;border-radius:50%;
    background:#fff;border:.5px solid rgba(0,0,0,.12);box-shadow:0 1px 3px rgba(0,0,0,.2);cursor:default}

  .twk-seg{position:relative;display:flex;padding:2px;border-radius:8px;
    background:rgba(0,0,0,.06);user-select:none}
  .twk-seg-thumb{position:absolute;top:2px;bottom:2px;border-radius:6px;
    background:rgba(255,255,255,.9);box-shadow:0 1px 2px rgba(0,0,0,.12);
    transition:left .15s cubic-bezier(.3,.7,.4,1),width .15s}
  .twk-seg.dragging .twk-seg-thumb{transition:none}
  .twk-seg button{appearance:none;position:relative;z-index:1;flex:1;border:0;
    background:transparent;color:inherit;font:inherit;font-weight:500;min-height:22px;
    border-radius:6px;cursor:default;padding:4px 6px;line-height:1.2;
    overflow-wrap:anywhere}

  .twk-toggle{position:relative;width:32px;height:18px;border:0;border-radius:999px;
    background:rgba(0,0,0,.15);transition:background .15s;cursor:default;padding:0}
  .twk-toggle[data-on="1"]{background:#34c759}
  .twk-toggle i{position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;
    background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .15s}
  .twk-toggle[data-on="1"] i{transform:translateX(14px)}

  .twk-num{display:flex;align-items:center;box-sizing:border-box;min-width:0;height:26px;padding:0 0 0 8px;
    border:.5px solid rgba(0,0,0,.1);border-radius:7px;background:rgba(255,255,255,.6)}
  .twk-num-lbl{font-weight:500;color:rgba(41,38,27,.6);cursor:ew-resize;
    user-select:none;padding-right:8px}
  .twk-num input{flex:1;min-width:0;height:100%;border:0;background:transparent;
    font:inherit;font-variant-numeric:tabular-nums;text-align:right;padding:0 8px 0 0;
    outline:none;color:inherit;-moz-appearance:textfield}
  .twk-num input::-webkit-inner-spin-button,.twk-num input::-webkit-outer-spin-button{
    -webkit-appearance:none;margin:0}
  .twk-num-unit{padding-right:8px;color:rgba(41,38,27,.45)}

  .twk-btn{appearance:none;height:26px;padding:0 12px;border:0;border-radius:7px;
    background:rgba(0,0,0,.78);color:#fff;font:inherit;font-weight:500;cursor:default}
  .twk-btn:hover{background:rgba(0,0,0,.88)}
  .twk-btn.secondary{background:rgba(0,0,0,.06);color:inherit}
  .twk-btn.secondary:hover{background:rgba(0,0,0,.1)}

  .twk-swatch{appearance:none;-webkit-appearance:none;width:56px;height:22px;
    border:.5px solid rgba(0,0,0,.1);border-radius:6px;padding:0;cursor:default;
    background:transparent;flex-shrink:0}
  .twk-swatch::-webkit-color-swatch-wrapper{padding:0}
  .twk-swatch::-webkit-color-swatch{border:0;border-radius:5.5px}
  .twk-swatch::-moz-color-swatch{border:0;border-radius:5.5px}

  .twk-chips{display:flex;gap:6px}
  .twk-chip{position:relative;appearance:none;flex:1;min-width:0;height:46px;
    padding:0;border:0;border-radius:6px;overflow:hidden;cursor:default;
    box-shadow:0 0 0 .5px rgba(0,0,0,.12),0 1px 2px rgba(0,0,0,.06);
    transition:transform .12s cubic-bezier(.3,.7,.4,1),box-shadow .12s}
  .twk-chip:hover{transform:translateY(-1px);
    box-shadow:0 0 0 .5px rgba(0,0,0,.18),0 4px 10px rgba(0,0,0,.12)}
  .twk-chip[data-on="1"]{box-shadow:0 0 0 1.5px rgba(0,0,0,.85),
    0 2px 6px rgba(0,0,0,.15)}
  .twk-chip>span{position:absolute;top:0;bottom:0;right:0;width:34%;
    display:flex;flex-direction:column;box-shadow:-1px 0 0 rgba(0,0,0,.1)}
  .twk-chip>span>i{flex:1;box-shadow:0 -1px 0 rgba(0,0,0,.1)}
  .twk-chip>span>i:first-child{box-shadow:none}
  .twk-chip svg{position:absolute;top:6px;left:6px;width:13px;height:13px;
    filter:drop-shadow(0 1px 1px rgba(0,0,0,.3))}
`;

// ── useTweaks ───────────────────────────────────────────────────────────────
// Single source of truth for tweak values. setTweak persists via the host
// (__edit_mode_set_keys → host rewrites the EDITMODE block on disk).
function useTweaks(defaults) {
  const [values, setValues] = React.useState(defaults);
  // Accepts either setTweak('key', value) or setTweak({ key: value, ... }) so a
  // useState-style call doesn't write a "[object Object]" key into the persisted
  // JSON block.
  const setTweak = React.useCallback((keyOrEdits, val) => {
    const edits = typeof keyOrEdits === 'object' && keyOrEdits !== null ? keyOrEdits : {
      [keyOrEdits]: val
    };
    setValues(prev => ({
      ...prev,
      ...edits
    }));
    window.parent.postMessage({
      type: '__edit_mode_set_keys',
      edits
    }, '*');
    // Same-window signal so in-page listeners (deck-stage rail thumbnails)
    // can react — the parent message only reaches the host, not peers.
    window.dispatchEvent(new CustomEvent('tweakchange', {
      detail: edits
    }));
  }, []);
  return [values, setTweak];
}

// ── TweaksPanel ─────────────────────────────────────────────────────────────
// Floating shell. Registers the protocol listener BEFORE announcing
// availability — if the announce ran first, the host's activate could land
// before our handler exists and the toolbar toggle would silently no-op.
// The close button posts __edit_mode_dismissed so the host's toolbar toggle
// flips off in lockstep; the host echoes __deactivate_edit_mode back which
// is what actually hides the panel.
function TweaksPanel({
  title = 'Tweaks',
  children
}) {
  const [open, setOpen] = React.useState(false);
  const dragRef = React.useRef(null);
  const offsetRef = React.useRef({
    x: 16,
    y: 16
  });
  const PAD = 16;
  const clampToViewport = React.useCallback(() => {
    const panel = dragRef.current;
    if (!panel) return;
    const w = panel.offsetWidth,
      h = panel.offsetHeight;
    const maxRight = Math.max(PAD, window.innerWidth - w - PAD);
    const maxBottom = Math.max(PAD, window.innerHeight - h - PAD);
    offsetRef.current = {
      x: Math.min(maxRight, Math.max(PAD, offsetRef.current.x)),
      y: Math.min(maxBottom, Math.max(PAD, offsetRef.current.y))
    };
    panel.style.right = offsetRef.current.x + 'px';
    panel.style.bottom = offsetRef.current.y + 'px';
  }, []);
  React.useEffect(() => {
    if (!open) return;
    clampToViewport();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', clampToViewport);
      return () => window.removeEventListener('resize', clampToViewport);
    }
    const ro = new ResizeObserver(clampToViewport);
    ro.observe(document.documentElement);
    return () => ro.disconnect();
  }, [open, clampToViewport]);
  React.useEffect(() => {
    const onMsg = e => {
      const t = e?.data?.type;
      if (t === '__activate_edit_mode') setOpen(true);else if (t === '__deactivate_edit_mode') setOpen(false);
    };
    window.addEventListener('message', onMsg);
    window.parent.postMessage({
      type: '__edit_mode_available'
    }, '*');
    return () => window.removeEventListener('message', onMsg);
  }, []);
  const dismiss = () => {
    setOpen(false);
    window.parent.postMessage({
      type: '__edit_mode_dismissed'
    }, '*');
  };
  const onDragStart = e => {
    const panel = dragRef.current;
    if (!panel) return;
    const r = panel.getBoundingClientRect();
    const sx = e.clientX,
      sy = e.clientY;
    const startRight = window.innerWidth - r.right;
    const startBottom = window.innerHeight - r.bottom;
    const move = ev => {
      offsetRef.current = {
        x: startRight - (ev.clientX - sx),
        y: startBottom - (ev.clientY - sy)
      };
      clampToViewport();
    };
    const up = () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  };
  if (!open) return null;
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("style", null, __TWEAKS_STYLE), /*#__PURE__*/React.createElement("div", {
    ref: dragRef,
    className: "twk-panel",
    "data-omelette-chrome": "",
    style: {
      right: offsetRef.current.x,
      bottom: offsetRef.current.y
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "twk-hd",
    onMouseDown: onDragStart
  }, /*#__PURE__*/React.createElement("b", null, title), /*#__PURE__*/React.createElement("button", {
    className: "twk-x",
    "aria-label": "Close tweaks",
    onMouseDown: e => e.stopPropagation(),
    onClick: dismiss
  }, "\u2715")), /*#__PURE__*/React.createElement("div", {
    className: "twk-body"
  }, children)));
}

// ── Layout helpers ──────────────────────────────────────────────────────────

function TweakSection({
  label,
  children
}) {
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "twk-sect"
  }, label), children);
}
function TweakRow({
  label,
  value,
  children,
  inline = false
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: inline ? 'twk-row twk-row-h' : 'twk-row'
  }, /*#__PURE__*/React.createElement("div", {
    className: "twk-lbl"
  }, /*#__PURE__*/React.createElement("span", null, label), value != null && /*#__PURE__*/React.createElement("span", {
    className: "twk-val"
  }, value)), children);
}

// ── Controls ────────────────────────────────────────────────────────────────

function TweakSlider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  unit = '',
  onChange
}) {
  return /*#__PURE__*/React.createElement(TweakRow, {
    label: label,
    value: `${value}${unit}`
  }, /*#__PURE__*/React.createElement("input", {
    type: "range",
    className: "twk-slider",
    min: min,
    max: max,
    step: step,
    value: value,
    onChange: e => onChange(Number(e.target.value))
  }));
}
function TweakToggle({
  label,
  value,
  onChange
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "twk-row twk-row-h"
  }, /*#__PURE__*/React.createElement("div", {
    className: "twk-lbl"
  }, /*#__PURE__*/React.createElement("span", null, label)), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "twk-toggle",
    "data-on": value ? '1' : '0',
    role: "switch",
    "aria-checked": !!value,
    onClick: () => onChange(!value)
  }, /*#__PURE__*/React.createElement("i", null)));
}
function TweakRadio({
  label,
  value,
  options,
  onChange
}) {
  const trackRef = React.useRef(null);
  const [dragging, setDragging] = React.useState(false);
  // The active value is read by pointer-move handlers attached for the lifetime
  // of a drag — ref it so a stale closure doesn't fire onChange for every move.
  const valueRef = React.useRef(value);
  valueRef.current = value;

  // Segments wrap mid-word once per-segment width runs out. The track is
  // ~248px (280 panel − 28 body pad − 4 seg pad), each button loses 12px
  // to its own padding, and 11.5px system-ui averages ~6.3px/char — so 2
  // options fit ~16 chars each, 3 fit ~10. Past that (or >3 options), fall
  // back to a dropdown rather than wrap.
  const labelLen = o => String(typeof o === 'object' ? o.label : o).length;
  const maxLen = options.reduce((m, o) => Math.max(m, labelLen(o)), 0);
  const fitsAsSegments = maxLen <= ({
    2: 16,
    3: 10
  }[options.length] ?? 0);
  if (!fitsAsSegments) {
    // <select> emits strings — map back to the original option value so the
    // fallback stays type-preserving (numbers, booleans) like the segment path.
    const resolve = s => {
      const m = options.find(o => String(typeof o === 'object' ? o.value : o) === s);
      return m === undefined ? s : typeof m === 'object' ? m.value : m;
    };
    return /*#__PURE__*/React.createElement(TweakSelect, {
      label: label,
      value: value,
      options: options,
      onChange: s => onChange(resolve(s))
    });
  }
  const opts = options.map(o => typeof o === 'object' ? o : {
    value: o,
    label: o
  });
  const idx = Math.max(0, opts.findIndex(o => o.value === value));
  const n = opts.length;
  const segAt = clientX => {
    const r = trackRef.current.getBoundingClientRect();
    const inner = r.width - 4;
    const i = Math.floor((clientX - r.left - 2) / inner * n);
    return opts[Math.max(0, Math.min(n - 1, i))].value;
  };
  const onPointerDown = e => {
    setDragging(true);
    const v0 = segAt(e.clientX);
    if (v0 !== valueRef.current) onChange(v0);
    const move = ev => {
      if (!trackRef.current) return;
      const v = segAt(ev.clientX);
      if (v !== valueRef.current) onChange(v);
    };
    const up = () => {
      setDragging(false);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  return /*#__PURE__*/React.createElement(TweakRow, {
    label: label
  }, /*#__PURE__*/React.createElement("div", {
    ref: trackRef,
    role: "radiogroup",
    onPointerDown: onPointerDown,
    className: dragging ? 'twk-seg dragging' : 'twk-seg'
  }, /*#__PURE__*/React.createElement("div", {
    className: "twk-seg-thumb",
    style: {
      left: `calc(2px + ${idx} * (100% - 4px) / ${n})`,
      width: `calc((100% - 4px) / ${n})`
    }
  }), opts.map(o => /*#__PURE__*/React.createElement("button", {
    key: o.value,
    type: "button",
    role: "radio",
    "aria-checked": o.value === value
  }, o.label))));
}
function TweakSelect({
  label,
  value,
  options,
  onChange
}) {
  return /*#__PURE__*/React.createElement(TweakRow, {
    label: label
  }, /*#__PURE__*/React.createElement("select", {
    className: "twk-field",
    value: value,
    onChange: e => onChange(e.target.value)
  }, options.map(o => {
    const v = typeof o === 'object' ? o.value : o;
    const l = typeof o === 'object' ? o.label : o;
    return /*#__PURE__*/React.createElement("option", {
      key: v,
      value: v
    }, l);
  })));
}
function TweakText({
  label,
  value,
  placeholder,
  onChange
}) {
  return /*#__PURE__*/React.createElement(TweakRow, {
    label: label
  }, /*#__PURE__*/React.createElement("input", {
    className: "twk-field",
    type: "text",
    value: value,
    placeholder: placeholder,
    onChange: e => onChange(e.target.value)
  }));
}
function TweakNumber({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange
}) {
  const clamp = n => {
    if (min != null && n < min) return min;
    if (max != null && n > max) return max;
    return n;
  };
  const startRef = React.useRef({
    x: 0,
    val: 0
  });
  const onScrubStart = e => {
    e.preventDefault();
    startRef.current = {
      x: e.clientX,
      val: value
    };
    const decimals = (String(step).split('.')[1] || '').length;
    const move = ev => {
      const dx = ev.clientX - startRef.current.x;
      const raw = startRef.current.val + dx * step;
      const snapped = Math.round(raw / step) * step;
      onChange(clamp(Number(snapped.toFixed(decimals))));
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "twk-num"
  }, /*#__PURE__*/React.createElement("span", {
    className: "twk-num-lbl",
    onPointerDown: onScrubStart
  }, label), /*#__PURE__*/React.createElement("input", {
    type: "number",
    value: value,
    min: min,
    max: max,
    step: step,
    onChange: e => onChange(clamp(Number(e.target.value)))
  }), unit && /*#__PURE__*/React.createElement("span", {
    className: "twk-num-unit"
  }, unit));
}

// Relative-luminance contrast pick — checkmarks drawn over a swatch need to
// read on both #111 and #fafafa without per-option configuration. Hex input
// only (#rgb / #rrggbb); named or rgb()/hsl() colors fall through to "light".
function __twkIsLight(hex) {
  const h = String(hex).replace('#', '');
  const x = h.length === 3 ? h.replace(/./g, c => c + c) : h.padEnd(6, '0');
  const n = parseInt(x.slice(0, 6), 16);
  if (Number.isNaN(n)) return true;
  const r = n >> 16 & 255,
    g = n >> 8 & 255,
    b = n & 255;
  return r * 299 + g * 587 + b * 114 > 148000;
}
const __TwkCheck = ({
  light
}) => /*#__PURE__*/React.createElement("svg", {
  viewBox: "0 0 14 14",
  "aria-hidden": "true"
}, /*#__PURE__*/React.createElement("path", {
  d: "M3 7.2 5.8 10 11 4.2",
  fill: "none",
  strokeWidth: "2.2",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  stroke: light ? 'rgba(0,0,0,.78)' : '#fff'
}));

// TweakColor — curated color/palette picker. Each option is either a single
// hex string or an array of 1-5 hex strings; the card adapts — a lone color
// renders solid, a palette renders colors[0] as the hero (left ~2/3) with the
// rest stacked in a sharp column on the right. onChange emits the
// option in the shape it was passed (string stays string, array stays array).
// Without options it falls back to the native color input for back-compat.
function TweakColor({
  label,
  value,
  options,
  onChange
}) {
  if (!options || !options.length) {
    return /*#__PURE__*/React.createElement("div", {
      className: "twk-row twk-row-h"
    }, /*#__PURE__*/React.createElement("div", {
      className: "twk-lbl"
    }, /*#__PURE__*/React.createElement("span", null, label)), /*#__PURE__*/React.createElement("input", {
      type: "color",
      className: "twk-swatch",
      value: value,
      onChange: e => onChange(e.target.value)
    }));
  }
  // Native <input type=color> emits lowercase hex per the HTML spec, so
  // compare case-insensitively. String() guards JSON.stringify(undefined),
  // which returns the primitive undefined (no .toLowerCase).
  const key = o => String(JSON.stringify(o)).toLowerCase();
  const cur = key(value);
  return /*#__PURE__*/React.createElement(TweakRow, {
    label: label
  }, /*#__PURE__*/React.createElement("div", {
    className: "twk-chips",
    role: "radiogroup"
  }, options.map((o, i) => {
    const colors = Array.isArray(o) ? o : [o];
    const [hero, ...rest] = colors;
    const sup = rest.slice(0, 4);
    const on = key(o) === cur;
    return /*#__PURE__*/React.createElement("button", {
      key: i,
      type: "button",
      className: "twk-chip",
      role: "radio",
      "aria-checked": on,
      "data-on": on ? '1' : '0',
      "aria-label": colors.join(', '),
      title: colors.join(' · '),
      style: {
        background: hero
      },
      onClick: () => onChange(o)
    }, sup.length > 0 && /*#__PURE__*/React.createElement("span", null, sup.map((c, j) => /*#__PURE__*/React.createElement("i", {
      key: j,
      style: {
        background: c
      }
    }))), on && /*#__PURE__*/React.createElement(__TwkCheck, {
      light: __twkIsLight(hero)
    }));
  })));
}
function TweakButton({
  label,
  onClick,
  secondary = false
}) {
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: secondary ? 'twk-btn secondary' : 'twk-btn',
    onClick: onClick
  }, label);
}
Object.assign(window, {
  useTweaks,
  TweaksPanel,
  TweakSection,
  TweakRow,
  TweakSlider,
  TweakToggle,
  TweakRadio,
  TweakSelect,
  TweakText,
  TweakNumber,
  TweakColor,
  TweakButton
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "tweaks-panel.jsx", error: String((e && e.message) || e) }); }

// ui_kits/admin-web/data.js
try { (() => {
// Sample data for the Warba Admin Web UI kit (fictional).
window.WARBA_DATA = {
  stats: [{
    label: "Collected (MTD)",
    value: "48,250",
    unit: "KD",
    icon: "Receipt",
    delta: "12% vs last month",
    deltaDir: "up"
  }, {
    label: "Outstanding",
    value: "6,120",
    unit: "KD",
    icon: "Flash",
    delta: "3% vs last month",
    deltaDir: "down"
  }, {
    label: "Active contracts",
    value: "184",
    icon: "DocumentText",
    delta: "6 new",
    deltaDir: "up"
  }, {
    label: "Occupancy",
    value: "92",
    unit: "%",
    icon: "Business",
    accent: true
  }],
  properties: [{
    id: "p1",
    name: "Khaitan 13",
    area: "Khaitan",
    units: 24,
    occupied: 22,
    type: "Residential",
    tone: "#1C1F2A"
  }, {
    id: "p2",
    name: "Salmiya Tower",
    area: "Salmiya",
    units: 40,
    occupied: 38,
    type: "Mixed use",
    tone: "#2A3550"
  }, {
    id: "p3",
    name: "Shuwaikh Depot",
    area: "Shuwaikh",
    units: 12,
    occupied: 9,
    type: "Commercial",
    tone: "#3A2E22"
  }, {
    id: "p4",
    name: "Hawally Court",
    area: "Hawally",
    units: 30,
    occupied: 30,
    type: "Residential",
    tone: "#27313F"
  }, {
    id: "p5",
    name: "Jahra Plaza",
    area: "Jahra",
    units: 18,
    occupied: 14,
    type: "Commercial",
    tone: "#322A3F"
  }, {
    id: "p6",
    name: "Fintas Villas",
    area: "Fintas",
    units: 16,
    occupied: 15,
    type: "Residential",
    tone: "#1E2A28"
  }],
  invoices: [{
    id: "1042",
    no: "Invoice №1042",
    property: "Khaitan 13 · Unit 4",
    tenant: "Ahmad Saleh",
    type: "Rent",
    period: "Mar 2025",
    amount: "450.000",
    status: "Paid",
    tone: "success"
  }, {
    id: "1043",
    no: "Invoice №1043",
    property: "Khaitan 13 · Unit 4",
    tenant: "Ahmad Saleh",
    type: "Water",
    period: "Mar 2025",
    amount: "18.500",
    status: "Pending",
    tone: "warning"
  }, {
    id: "1044",
    no: "Invoice №1044",
    property: "Salmiya Tower · 12B",
    tenant: "Noura Al-Fadhli",
    type: "Electricity",
    period: "Mar 2025",
    amount: "32.750",
    status: "Overdue",
    tone: "danger"
  }, {
    id: "1045",
    no: "Invoice №1045",
    property: "Salmiya Tower · 12B",
    tenant: "Noura Al-Fadhli",
    type: "Rent",
    period: "Mar 2025",
    amount: "620.000",
    status: "Paid",
    tone: "success"
  }, {
    id: "1046",
    no: "Invoice №1046",
    property: "Hawally Court · 7",
    tenant: "Yousef Marafie",
    type: "Rent",
    period: "Mar 2025",
    amount: "380.000",
    status: "Draft",
    tone: "neutral"
  }, {
    id: "1047",
    no: "Invoice №1047",
    property: "Fintas Villas · V3",
    tenant: "Dana Al-Rashed",
    type: "Rent",
    period: "Mar 2025",
    amount: "700.000",
    status: "Paid",
    tone: "success"
  }, {
    id: "1048",
    no: "Invoice №1048",
    property: "Jahra Plaza · S2",
    tenant: "Bader Investments",
    type: "Rent",
    period: "Mar 2025",
    amount: "1,250.000",
    status: "Pending",
    tone: "warning"
  }, {
    id: "1049",
    no: "Invoice №1049",
    property: "Shuwaikh Depot · D1",
    tenant: "Gulf Logistics Co.",
    type: "Rent",
    period: "Mar 2025",
    amount: "2,100.000",
    status: "Overdue",
    tone: "danger"
  }],
  activity: [{
    icon: "CheckmarkCircle",
    tone: "var(--success)",
    text: "Payment received — Invoice №1042",
    meta: "450.000 KD · KNET",
    time: "10m ago"
  }, {
    icon: "DocumentText",
    tone: "var(--accent)",
    text: "New contract signed — Hawally Court · 7",
    meta: "Yousef Marafie",
    time: "1h ago"
  }, {
    icon: "Water",
    tone: "var(--info)",
    text: "Water meter reading logged — Khaitan 13",
    meta: "Unit 4 · 1,204 m³",
    time: "3h ago"
  }, {
    icon: "Flag",
    tone: "var(--error)",
    text: "Invoice №1044 marked overdue",
    meta: "Salmiya Tower · 12B",
    time: "Yesterday"
  }]
};
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/admin-web/data.js", error: String((e && e.message) || e) }); }

// ui_kits/admin-web/screens.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
// Warba Admin Web — screen components. Attaches window.AdminScreens.
(function () {
  const WB = window.WarbaDesignSystem_e413fa;
  const {
    Card,
    StatCard,
    Badge,
    Table,
    Pagination,
    Button,
    IconButton,
    SearchBox,
    Tag,
    Tabs,
    Breadcrumb,
    Avatar,
    Icon,
    Divider,
    EmptyState,
    ProgressBar
  } = WB;
  const LOGO = "../../assets/logos";
  function PageHeader({
    crumbs,
    title,
    subtitle,
    actions
  }) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 14,
        marginBottom: 24
      }
    }, /*#__PURE__*/React.createElement(Breadcrumb, {
      items: crumbs
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "space-between",
        gap: 16,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", {
      style: {
        margin: 0,
        fontSize: "var(--fs-h1)",
        fontWeight: "var(--weight-bold)",
        letterSpacing: "var(--ls-tight)",
        color: "var(--text-strong)"
      }
    }, title), subtitle && /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 4,
        fontSize: "var(--fs-body)",
        color: "var(--text-muted)"
      }
    }, subtitle)), actions && /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 10
      }
    }, actions)));
  }
  function PropertyThumb({
    name,
    tone,
    h = 120
  }) {
    const initials = name.split(/\s+/).slice(0, 2).map(w => w[0]).join("");
    return /*#__PURE__*/React.createElement("div", {
      style: {
        height: h,
        background: tone,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        position: "absolute",
        inset: 0,
        opacity: 0.12,
        background: "radial-gradient(circle at 70% 30%, var(--camel), transparent 60%)"
      }
    }), /*#__PURE__*/React.createElement(Icon, {
      name: "Business",
      size: 36,
      style: {
        color: "rgba(255,255,255,0.85)"
      }
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        position: "absolute",
        left: 14,
        bottom: 12,
        color: "#fff",
        fontWeight: 800,
        fontSize: 13,
        letterSpacing: "0.04em",
        opacity: 0.9
      }
    }, initials));
  }

  /* ---------------- Dashboard ---------------- */
  function Dashboard({
    onOpenInvoice
  }) {
    const D = window.WARBA_DATA;
    return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(PageHeader, {
      crumbs: [{
        label: "Home"
      }, {
        label: "Dashboard"
      }],
      title: "Dashboard",
      subtitle: "Portfolio overview \xB7 March 2025",
      actions: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
        variant: "outline",
        icon: "CloudDownload"
      }, "Export"), /*#__PURE__*/React.createElement(Button, {
        variant: "primary",
        icon: "AddCircle"
      }, "New invoice"))
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: 16,
        marginBottom: 22
      }
    }, D.stats.map((s, i) => /*#__PURE__*/React.createElement(StatCard, _extends({
      key: i
    }, s)))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "1.6fr 1fr",
        gap: 16
      }
    }, /*#__PURE__*/React.createElement(Card, {
      title: "Recent invoices",
      actions: /*#__PURE__*/React.createElement(Button, {
        variant: "ghost",
        size: "sm",
        iconAfter: "ChevronForward"
      }, "View all"),
      padding: 0
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "0 4px 4px"
      }
    }, /*#__PURE__*/React.createElement(Table, {
      columns: [{
        key: "no",
        header: "Invoice"
      }, {
        key: "tenant",
        header: "Tenant"
      }, {
        key: "amount",
        header: "Amount",
        align: "end",
        nowrap: true,
        render: r => `${r.amount} KD`
      }, {
        key: "status",
        header: "Status",
        align: "end",
        render: r => /*#__PURE__*/React.createElement(Badge, {
          tone: r.tone,
          dot: true
        }, r.status)
      }],
      rows: D.invoices.slice(0, 5),
      onRowClick: onOpenInvoice
    }))), /*#__PURE__*/React.createElement(Card, {
      title: "Activity"
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 2
      }
    }, D.activity.map((a, i) => /*#__PURE__*/React.createElement("div", {
      key: i,
      style: {
        display: "flex",
        gap: 12,
        padding: "12px 0",
        borderBottom: i < D.activity.length - 1 ? "1px solid var(--border-hairline)" : "none"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        width: 34,
        height: 34,
        flex: "none",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        color: a.tone,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: a.icon,
      size: 18
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: "var(--fs-body-sm)",
        fontWeight: "var(--weight-medium)",
        color: "var(--text-strong)"
      }
    }, a.text), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: "var(--fs-caption)",
        color: "var(--text-muted)",
        marginTop: 2
      }
    }, a.meta, " \xB7 ", a.time))))))));
  }

  /* ---------------- Invoices ---------------- */
  function Invoices({
    onOpenInvoice
  }) {
    const D = window.WARBA_DATA;
    const [tab, setTab] = React.useState("all");
    const [q, setQ] = React.useState("");
    const [page, setPage] = React.useState(1);
    let rows = D.invoices;
    if (tab !== "all") rows = rows.filter(r => r.status.toLowerCase() === tab);
    if (q) rows = rows.filter(r => (r.no + r.tenant + r.property).toLowerCase().includes(q.toLowerCase()));
    return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(PageHeader, {
      crumbs: [{
        label: "Home"
      }, {
        label: "Invoices Management"
      }],
      title: "Invoices",
      subtitle: `${D.invoices.length} invoices · March 2025`,
      actions: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
        variant: "outline",
        icon: "CloudUpload"
      }, "Import"), /*#__PURE__*/React.createElement(Button, {
        variant: "primary",
        icon: "AddCircle"
      }, "New invoice"))
    }), /*#__PURE__*/React.createElement(Card, {
      padding: 0
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 14,
        padding: "16px 18px",
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement(Tabs, {
      active: tab,
      onSelect: t => {
        setTab(t);
        setPage(1);
      },
      items: [{
        key: "all",
        label: "All",
        count: D.invoices.length
      }, {
        key: "paid",
        label: "Paid",
        count: D.invoices.filter(i => i.status === "Paid").length
      }, {
        key: "pending",
        label: "Pending",
        count: D.invoices.filter(i => i.status === "Pending").length
      }, {
        key: "overdue",
        label: "Overdue",
        count: D.invoices.filter(i => i.status === "Overdue").length
      }]
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 10,
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement(SearchBox, {
      placeholder: "Search invoices\u2026",
      value: q,
      onChange: e => setQ(e.target.value),
      onClear: () => setQ(""),
      size: "sm",
      style: {
        minWidth: 230
      }
    }), /*#__PURE__*/React.createElement(Tag, {
      caret: true
    }, "This month"), /*#__PURE__*/React.createElement(IconButton, {
      name: "SwapVertical",
      variant: "outline",
      label: "Sort",
      size: "sm"
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        borderTop: "1px solid var(--border-hairline)"
      }
    }), rows.length ? /*#__PURE__*/React.createElement(Table, {
      columns: [{
        key: "no",
        header: "Invoice"
      }, {
        key: "property",
        header: "Property"
      }, {
        key: "tenant",
        header: "Tenant"
      }, {
        key: "type",
        header: "Type",
        render: r => /*#__PURE__*/React.createElement(Badge, {
          tone: r.type === "Water" ? "info" : r.type === "Electricity" ? "warning" : "neutral"
        }, r.type)
      }, {
        key: "amount",
        header: "Amount",
        align: "end",
        nowrap: true,
        render: r => `${r.amount} KD`
      }, {
        key: "status",
        header: "Status",
        align: "end",
        render: r => /*#__PURE__*/React.createElement(Badge, {
          tone: r.tone,
          dot: true
        }, r.status)
      }],
      rows: rows,
      onRowClick: onOpenInvoice
    }) : /*#__PURE__*/React.createElement(EmptyState, {
      title: "No invoices found",
      message: "Try a different filter or search term.",
      compact: true
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "14px 18px",
        borderTop: "1px solid var(--border-hairline)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: "var(--fs-caption)",
        color: "var(--text-muted)"
      }
    }, "Showing ", rows.length, " of ", D.invoices.length), /*#__PURE__*/React.createElement(Pagination, {
      page: page,
      pageCount: 8,
      onChange: setPage
    }))));
  }

  /* ---------------- Properties ---------------- */
  function Properties() {
    const D = window.WARBA_DATA;
    return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(PageHeader, {
      crumbs: [{
        label: "Home"
      }, {
        label: "Properties"
      }],
      title: "Properties",
      subtitle: `${D.properties.length} properties across Kuwait`,
      actions: /*#__PURE__*/React.createElement(Button, {
        variant: "primary",
        icon: "AddCircle"
      }, "Add property")
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gap: 16
      }
    }, D.properties.map(p => {
      const pct = Math.round(p.occupied / p.units * 100);
      return /*#__PURE__*/React.createElement(Card, {
        key: p.id,
        padding: 0,
        hoverable: true
      }, /*#__PURE__*/React.createElement(PropertyThumb, {
        name: p.name,
        tone: p.tone
      }), /*#__PURE__*/React.createElement("div", {
        style: {
          padding: 18
        }
      }, /*#__PURE__*/React.createElement("div", {
        style: {
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 8
        }
      }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
        style: {
          fontSize: "var(--fs-h4)",
          fontWeight: "var(--weight-bold)",
          color: "var(--text-strong)"
        }
      }, p.name), /*#__PURE__*/React.createElement("div", {
        style: {
          fontSize: "var(--fs-body-sm)",
          color: "var(--text-muted)",
          marginTop: 2
        }
      }, p.area)), /*#__PURE__*/React.createElement(Badge, {
        tone: p.type === "Residential" ? "accent" : p.type === "Commercial" ? "info" : "neutral"
      }, p.type)), /*#__PURE__*/React.createElement("div", {
        style: {
          marginTop: 16
        }
      }, /*#__PURE__*/React.createElement(ProgressBar, {
        value: pct,
        tone: pct === 100 ? "success" : "accent",
        label: `Occupancy · ${p.occupied}/${p.units} units`
      }))));
    })));
  }
  window.AdminScreens = {
    Dashboard,
    Invoices,
    Properties
  };
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/admin-web/screens.jsx", error: String((e && e.message) || e) }); }

// ui_kits/property-dashboard/charts.jsx
try { (() => {
// Warba — Property Dashboard data-viz primitives (simple SVG). window.PDCharts
(function () {
  const e = React.createElement;

  // Compact area + line sparkline for property cards.
  function Sparkline({
    data,
    w = 132,
    h = 40,
    color = "var(--accent)",
    fill = "var(--accent-soft)"
  }) {
    const min = Math.min(...data),
      max = Math.max(...data);
    const pad = 3,
      span = max - min || 1;
    const n = data.length;
    const x = i => pad + i * (w - pad * 2) / (n - 1);
    const y = v => pad + (h - pad * 2) * (1 - (v - min) / span);
    const pts = data.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
    const area = `${pad},${h - pad} ${pts} ${w - pad},${h - pad}`;
    const last = data.length - 1;
    return e("svg", {
      width: w,
      height: h,
      viewBox: `0 0 ${w} ${h}`,
      style: {
        display: "block",
        overflow: "visible"
      }
    }, e("polygon", {
      points: area,
      fill,
      opacity: 0.6
    }), e("polyline", {
      points: pts,
      fill: "none",
      stroke: color,
      strokeWidth: 2,
      strokeLinejoin: "round",
      strokeLinecap: "round"
    }), e("circle", {
      cx: x(last),
      cy: y(data[last]),
      r: 3,
      fill: color
    }));
  }

  // Monthly bar chart for the detail view.
  function BarChart({
    data,
    labels,
    w = 560,
    h = 200,
    color = "var(--accent)",
    format
  }) {
    const max = Math.max(...data) * 1.12;
    const padL = 8,
      padR = 8,
      padT = 10,
      padB = 26;
    const plotW = w - padL - padR,
      plotH = h - padT - padB;
    const n = data.length;
    const slot = plotW / n;
    const bw = Math.min(40, slot * 0.5);
    const gy = [0, 0.5, 1].map(f => padT + plotH * f);
    return e("svg", {
      width: "100%",
      viewBox: `0 0 ${w} ${h}`,
      style: {
        display: "block"
      }
    }, gy.map((gyv, i) => e("line", {
      key: i,
      x1: padL,
      x2: w - padR,
      y1: gyv,
      y2: gyv,
      stroke: "var(--border-hairline)",
      strokeWidth: 1
    })), data.map((v, i) => {
      const bh = v / max * plotH;
      const cx = padL + slot * i + slot / 2;
      const isLast = i === n - 1;
      return e("g", {
        key: i
      }, e("rect", {
        x: cx - bw / 2,
        y: padT + plotH - bh,
        width: bw,
        height: Math.max(2, bh),
        rx: 3,
        fill: isLast ? color : "var(--camel-40)"
      }), e("text", {
        x: cx,
        y: h - 8,
        textAnchor: "middle",
        fontSize: 11,
        fontWeight: 600,
        fill: "var(--text-muted)",
        fontFamily: "var(--font-sans)"
      }, labels[i]));
    }));
  }

  // Ring gauge for occupancy / collection rate.
  function Donut({
    value,
    size = 96,
    stroke = 9,
    color = "var(--accent)",
    track = "var(--fill-soft)",
    label,
    sub
  }) {
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const off = c * (1 - Math.max(0, Math.min(100, value)) / 100);
    return e("div", {
      style: {
        position: "relative",
        width: size,
        height: size,
        flex: "none"
      }
    }, e("svg", {
      width: size,
      height: size,
      style: {
        transform: "rotate(-90deg)"
      }
    }, e("circle", {
      cx: size / 2,
      cy: size / 2,
      r,
      fill: "none",
      stroke: track,
      strokeWidth: stroke
    }), e("circle", {
      cx: size / 2,
      cy: size / 2,
      r,
      fill: "none",
      stroke: color,
      strokeWidth: stroke,
      strokeDasharray: c,
      strokeDashoffset: off,
      strokeLinecap: "round",
      style: {
        transition: "stroke-dashoffset var(--duration-slow) var(--ease-out)"
      }
    })), e("div", {
      style: {
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        lineHeight: 1
      }
    }, e("span", {
      style: {
        fontSize: size > 80 ? 24 : 18,
        fontWeight: 900,
        color: "var(--text-strong)",
        letterSpacing: "-0.02em"
      }
    }, label != null ? label : `${value}%`), sub && e("span", {
      style: {
        fontSize: 10,
        fontWeight: 700,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        color: "var(--text-muted)",
        marginTop: 4
      }
    }, sub)));
  }
  window.PDCharts = {
    Sparkline,
    BarChart,
    Donut
  };
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/property-dashboard/charts.jsx", error: String((e && e.message) || e) }); }

// ui_kits/property-dashboard/data.js
try { (() => {
// Warba — Property Dashboard sample data (fictional).
// Money is KWD with 3 decimals (fils). Numbers stored raw; formatted in UI.
(function () {
  const months = ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];
  const properties = [{
    id: "p1",
    name: "Khaitan 13",
    area: "Khaitan, Block 4",
    type: "Residential",
    tone: "#1C1F2A",
    units: 24,
    occupied: 22,
    billed: 10650,
    collected: 9820,
    outstanding: 830,
    overdueCount: 1,
    overdueValue: 450,
    contracts: 22,
    expiring: 2,
    trend: [8200, 8900, 9100, 9600, 9400, 9820],
    invoices: [{
      no: "1042",
      unit: "Unit 4",
      tenant: "Ahmad Saleh",
      type: "Rent",
      amount: 450,
      status: "Paid",
      tone: "success"
    }, {
      no: "1043",
      unit: "Unit 4",
      tenant: "Ahmad Saleh",
      type: "Water",
      amount: 18.5,
      status: "Pending",
      tone: "warning"
    }, {
      no: "1051",
      unit: "Unit 9",
      tenant: "Mariam Al-Ali",
      type: "Rent",
      amount: 420,
      status: "Paid",
      tone: "success"
    }, {
      no: "1052",
      unit: "Unit 12",
      tenant: "Khaled Nasser",
      type: "Electricity",
      amount: 26.75,
      status: "Overdue",
      tone: "danger"
    }],
    meters: {
      water: {
        reading: 1204,
        unit: "m³",
        delta: "+38"
      },
      electricity: {
        reading: 8460,
        unit: "kWh",
        delta: "+412"
      }
    }
  }, {
    id: "p2",
    name: "Salmiya Tower",
    area: "Salmiya, Salem Mubarak St",
    type: "Mixed use",
    tone: "#2A3550",
    units: 40,
    occupied: 38,
    billed: 28400,
    collected: 26950,
    outstanding: 1450,
    overdueCount: 2,
    overdueValue: 980,
    contracts: 38,
    expiring: 3,
    trend: [22000, 23500, 24800, 25600, 26100, 26950],
    invoices: [{
      no: "1044",
      unit: "12B",
      tenant: "Noura Al-Fadhli",
      type: "Electricity",
      amount: 32.75,
      status: "Overdue",
      tone: "danger"
    }, {
      no: "1045",
      unit: "12B",
      tenant: "Noura Al-Fadhli",
      type: "Rent",
      amount: 620,
      status: "Paid",
      tone: "success"
    }, {
      no: "1061",
      unit: "G-Retail 2",
      tenant: "Bayan Cafe",
      type: "Rent",
      amount: 1100,
      status: "Paid",
      tone: "success"
    }, {
      no: "1062",
      unit: "18A",
      tenant: "Salem Group",
      type: "Rent",
      amount: 740,
      status: "Pending",
      tone: "warning"
    }],
    meters: {
      water: {
        reading: 3890,
        unit: "m³",
        delta: "+121"
      },
      electricity: {
        reading: 24310,
        unit: "kWh",
        delta: "+1,040"
      }
    }
  }, {
    id: "p3",
    name: "Shuwaikh Depot",
    area: "Shuwaikh Industrial",
    type: "Commercial",
    tone: "#3A2E22",
    units: 12,
    occupied: 9,
    billed: 14200,
    collected: 11100,
    outstanding: 3100,
    overdueCount: 3,
    overdueValue: 2100,
    contracts: 9,
    expiring: 1,
    trend: [12800, 11500, 12200, 10800, 11900, 11100],
    invoices: [{
      no: "1049",
      unit: "D1",
      tenant: "Gulf Logistics Co.",
      type: "Rent",
      amount: 2100,
      status: "Overdue",
      tone: "danger"
    }, {
      no: "1071",
      unit: "D3",
      tenant: "Marine Supplies",
      type: "Rent",
      amount: 1450,
      status: "Pending",
      tone: "warning"
    }, {
      no: "1072",
      unit: "D5",
      tenant: "AutoParts WLL",
      type: "Rent",
      amount: 980,
      status: "Paid",
      tone: "success"
    }],
    meters: {
      water: {
        reading: 640,
        unit: "m³",
        delta: "+12"
      },
      electricity: {
        reading: 41200,
        unit: "kWh",
        delta: "+2,180"
      }
    }
  }, {
    id: "p4",
    name: "Hawally Court",
    area: "Hawally, Tunis St",
    type: "Residential",
    tone: "#27313F",
    units: 30,
    occupied: 30,
    billed: 13500,
    collected: 13140,
    outstanding: 360,
    overdueCount: 0,
    overdueValue: 0,
    contracts: 30,
    expiring: 4,
    trend: [11800, 12200, 12600, 12900, 13050, 13140],
    invoices: [{
      no: "1046",
      unit: "Apt 7",
      tenant: "Yousef Marafie",
      type: "Rent",
      amount: 380,
      status: "Paid",
      tone: "success"
    }, {
      no: "1081",
      unit: "Apt 11",
      tenant: "Hessa Al-Roumi",
      type: "Rent",
      amount: 410,
      status: "Paid",
      tone: "success"
    }, {
      no: "1082",
      unit: "Apt 21",
      tenant: "Omar Tariq",
      type: "Water",
      amount: 14.25,
      status: "Pending",
      tone: "warning"
    }],
    meters: {
      water: {
        reading: 2210,
        unit: "m³",
        delta: "+74"
      },
      electricity: {
        reading: 12980,
        unit: "kWh",
        delta: "+560"
      }
    }
  }, {
    id: "p5",
    name: "Jahra Plaza",
    area: "Jahra, Central Market",
    type: "Commercial",
    tone: "#322A3F",
    units: 18,
    occupied: 14,
    billed: 9300,
    collected: 7050,
    outstanding: 2250,
    overdueCount: 2,
    overdueValue: 1250,
    contracts: 14,
    expiring: 1,
    trend: [6800, 7200, 6500, 7400, 6900, 7050],
    invoices: [{
      no: "1048",
      unit: "S2",
      tenant: "Bader Investments",
      type: "Rent",
      amount: 1250,
      status: "Pending",
      tone: "warning"
    }, {
      no: "1091",
      unit: "S7",
      tenant: "Jahra Pharmacy",
      type: "Rent",
      amount: 680,
      status: "Overdue",
      tone: "danger"
    }, {
      no: "1092",
      unit: "S9",
      tenant: "Quick Mart",
      type: "Electricity",
      amount: 41.5,
      status: "Paid",
      tone: "success"
    }],
    meters: {
      water: {
        reading: 980,
        unit: "m³",
        delta: "+22"
      },
      electricity: {
        reading: 18640,
        unit: "kWh",
        delta: "+890"
      }
    }
  }, {
    id: "p6",
    name: "Fintas Villas",
    area: "Fintas, Block 7",
    type: "Residential",
    tone: "#1E2A28",
    units: 16,
    occupied: 15,
    billed: 11900,
    collected: 11200,
    outstanding: 700,
    overdueCount: 1,
    overdueValue: 700,
    contracts: 15,
    expiring: 0,
    trend: [9800, 10400, 10800, 11000, 11150, 11200],
    invoices: [{
      no: "1047",
      unit: "Villa V3",
      tenant: "Dana Al-Rashed",
      type: "Rent",
      amount: 700,
      status: "Overdue",
      tone: "danger"
    }, {
      no: "1101",
      unit: "Villa V6",
      tenant: "Faisal Al-Otaibi",
      type: "Rent",
      amount: 750,
      status: "Paid",
      tone: "success"
    }, {
      no: "1102",
      unit: "Villa V9",
      tenant: "Latifa Sami",
      type: "Water",
      amount: 21.0,
      status: "Paid",
      tone: "success"
    }],
    meters: {
      water: {
        reading: 1560,
        unit: "m³",
        delta: "+49"
      },
      electricity: {
        reading: 9870,
        unit: "kWh",
        delta: "+438"
      }
    }
  }];
  const sum = k => properties.reduce((a, p) => a + p[k], 0);
  const portfolio = {
    collected: sum("collected"),
    outstanding: sum("outstanding"),
    billed: sum("billed"),
    overdueCount: sum("overdueCount"),
    overdueValue: sum("overdueValue"),
    units: sum("units"),
    occupied: sum("occupied"),
    contracts: sum("contracts"),
    expiring: sum("expiring"),
    properties: properties.length
  };
  portfolio.occupancy = Math.round(portfolio.occupied / portfolio.units * 100);
  portfolio.collectionRate = Math.round(portfolio.collected / portfolio.billed * 100);
  // portfolio collection trend = sum of property trends per month
  portfolio.trend = months.map((_, i) => properties.reduce((a, p) => a + p.trend[i], 0));

  // derive per-property occupancy + collection rate
  properties.forEach(p => {
    p.occupancy = Math.round(p.occupied / p.units * 100);
    p.collectionRate = Math.round(p.collected / p.billed * 100);
  });
  window.PD_DATA = {
    months,
    properties,
    portfolio
  };
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/property-dashboard/data.js", error: String((e && e.message) || e) }); }

// ui_kits/property-dashboard/screens.jsx
try { (() => {
// Warba — Property Dashboard screens. window.PDScreens
(function () {
  const WB = window.WarbaDesignSystem_e413fa;
  const {
    StatCard,
    Badge,
    Table,
    Button,
    IconButton,
    Icon,
    Divider,
    Tag,
    SearchBox
  } = WB;
  const {
    Sparkline,
    BarChart,
    Donut
  } = window.PDCharts;
  const e = React.createElement;
  const fmt3 = n => n.toLocaleString("en-US", {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3
  });
  const fmt0 = n => n.toLocaleString("en-US", {
    maximumFractionDigits: 0
  });
  function delta(trend) {
    const a = trend[trend.length - 2],
      b = trend[trend.length - 1];
    const d = (b - a) / a * 100;
    return {
      dir: d >= 0 ? "up" : "down",
      txt: `${d >= 0 ? "+" : ""}${d.toFixed(1)}% vs last month`
    };
  }
  const occTone = p => p.occupancy >= 95 ? "success" : p.occupancy >= 80 ? "accent" : "danger";
  const typeTone = t => t === "Residential" ? "accent" : t === "Commercial" ? "info" : "neutral";

  /* ---------- tiny building thumb chip ---------- */
  function Glyph({
    tone,
    size = 44,
    icon = 18
  }) {
    return e("span", {
      style: {
        width: size,
        height: size,
        flex: "none",
        borderRadius: "var(--radius-sm)",
        background: tone,
        color: "rgba(255,255,255,0.92)",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden"
      }
    }, e("span", {
      style: {
        position: "absolute",
        inset: 0,
        opacity: 0.16,
        background: "radial-gradient(circle at 70% 25%, var(--camel), transparent 62%)"
      }
    }), e(Icon, {
      name: "Business",
      size: icon
    }));
  }
  function MiniMetric({
    label,
    value,
    sub,
    tone
  }) {
    return e("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 3,
        minWidth: 0
      }
    }, e("span", {
      style: {
        fontSize: 10.5,
        fontWeight: 700,
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        color: "var(--text-muted)"
      }
    }, label), e("span", {
      style: {
        fontSize: 15,
        fontWeight: 800,
        color: tone || "var(--text-strong)",
        letterSpacing: "-0.01em",
        whiteSpace: "nowrap"
      }
    }, value), sub && e("span", {
      style: {
        fontSize: 11,
        color: "var(--text-muted)",
        whiteSpace: "nowrap"
      }
    }, sub));
  }

  /* ============ PROPERTY CARD (the per-property metric tile) ============ */
  function PropertyCard({
    p,
    onOpen,
    showTrend
  }) {
    const d = delta(p.trend);
    const [hover, setHover] = React.useState(false);
    return e("div", {
      onClick: () => onOpen(p),
      onMouseEnter: () => setHover(true),
      onMouseLeave: () => setHover(false),
      style: {
        background: "var(--surface-card)",
        border: "1px solid var(--border-hairline)",
        borderRadius: "var(--radius-lg)",
        boxShadow: hover ? "var(--elevation-popover)" : "var(--elevation-card)",
        cursor: "pointer",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        transform: hover ? "translateY(-2px)" : "none",
        transition: "box-shadow var(--duration) var(--ease-standard), transform var(--duration) var(--ease-standard)"
      }
    }, e("div", {
      style: {
        padding: 18,
        display: "flex",
        flexDirection: "column",
        gap: 16
      }
    },
    // header
    e("div", {
      style: {
        display: "flex",
        alignItems: "flex-start",
        gap: 12
      }
    }, e(Glyph, {
      tone: p.tone
    }), e("div", {
      style: {
        flex: 1,
        minWidth: 0
      }
    }, e("div", {
      style: {
        fontSize: "var(--fs-h4)",
        fontWeight: 700,
        color: "var(--text-strong)",
        lineHeight: 1.15
      }
    }, p.name), e("div", {
      style: {
        fontSize: "var(--fs-body-sm)",
        color: "var(--text-muted)",
        marginTop: 2,
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap"
      }
    }, p.area)), e(Badge, {
      tone: typeTone(p.type)
    }, p.type)),
    // hero metric + sparkline
    e("div", {
      style: {
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "space-between",
        gap: 10
      }
    }, e("div", null, e("div", {
      style: {
        fontSize: 10.5,
        fontWeight: 700,
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        color: "var(--text-muted)"
      }
    }, "Collected · MTD"), e("div", {
      style: {
        display: "flex",
        alignItems: "baseline",
        gap: 5,
        marginTop: 5
      }
    }, e("span", {
      style: {
        fontSize: 27,
        fontWeight: 900,
        letterSpacing: "-0.02em",
        color: "var(--text-strong)",
        lineHeight: 1
      }
    }, fmt3(p.collected)), e("span", {
      style: {
        fontSize: 13,
        fontWeight: 600,
        color: "var(--text-muted)"
      }
    }, "KD")), e("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 3,
        marginTop: 6,
        fontSize: 12,
        fontWeight: 600,
        color: d.dir === "up" ? "var(--success)" : "var(--error)"
      }
    }, e(Icon, {
      name: d.dir === "up" ? "ArrowUp" : "ArrowDown",
      size: 13
    }), e("span", null, d.txt))), showTrend !== false && e(Sparkline, {
      data: p.trend,
      color: occTone(p) === "danger" ? "var(--error)" : "var(--accent)",
      fill: "var(--accent-soft)"
    })),
    // occupancy bar
    e("div", null, e("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        marginBottom: 6,
        fontSize: 12,
        fontWeight: 600,
        color: "var(--text-muted)"
      }
    }, e("span", null, "Occupancy"), e("span", {
      style: {
        fontVariantNumeric: "tabular-nums",
        color: "var(--text-strong)"
      }
    }, `${p.occupied}/${p.units} units · ${p.occupancy}%`)), e("div", {
      style: {
        height: 8,
        background: "var(--fill-soft)",
        borderRadius: 999,
        overflow: "hidden"
      }
    }, e("div", {
      style: {
        height: "100%",
        width: `${p.occupancy}%`,
        borderRadius: 999,
        background: occTone(p) === "success" ? "var(--success)" : occTone(p) === "danger" ? "var(--error)" : "var(--accent)",
        transition: "width var(--duration-slow) var(--ease-out)"
      }
    })))),
    // mini metrics footer
    e("div", {
      style: {
        borderTop: "1px solid var(--border-hairline)",
        background: "var(--bg-raised)",
        padding: "13px 18px",
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr",
        gap: 10
      }
    }, e(MiniMetric, {
      label: "Outstanding",
      value: `${fmt3(p.outstanding)}`,
      sub: "KD"
    }), e(MiniMetric, {
      label: "Overdue",
      value: p.overdueCount === 0 ? "None" : `${p.overdueCount} inv`,
      sub: p.overdueCount === 0 ? "all current" : `${fmt0(p.overdueValue)} KD`,
      tone: p.overdueCount ? "var(--error)" : "var(--success)"
    }), e(MiniMetric, {
      label: "Collection",
      value: `${p.collectionRate}%`,
      sub: "of billed"
    })));
  }

  /* ===================== PORTFOLIO VIEW ===================== */
  function Portfolio({
    onOpen,
    mode,
    showTrend
  }) {
    const D = window.PD_DATA,
      pf = D.portfolio;
    const dt = delta(pf.trend);
    const stats = [{
      label: "Collected (MTD)",
      value: fmt0(pf.collected),
      unit: "KD",
      icon: "Receipt",
      delta: dt.txt,
      deltaDir: dt.dir
    }, {
      label: "Outstanding",
      value: fmt0(pf.outstanding),
      unit: "KD",
      icon: "Flag"
    }, {
      label: "Overdue",
      value: String(pf.overdueCount),
      unit: "invoices",
      icon: "Flash"
    }, {
      label: "Occupancy",
      value: String(pf.occupancy),
      unit: "%",
      icon: "Business",
      accent: true
    }];
    return e("div", null,
    // page header
    e("div", {
      style: {
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "space-between",
        gap: 16,
        flexWrap: "wrap",
        marginBottom: 22
      }
    }, e("div", null, mode !== "mobile" && e("div", {
      style: {
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        color: "var(--text-muted)",
        marginBottom: 8
      }
    }, "Portfolio · March 2025"), e("h1", {
      style: {
        margin: 0,
        fontSize: mode === "mobile" ? 26 : "var(--fs-h1)",
        fontWeight: 700,
        letterSpacing: "-0.02em",
        color: "var(--text-strong)"
      }
    }, "Properties"), e("div", {
      style: {
        marginTop: 4,
        fontSize: "var(--fs-body)",
        color: "var(--text-muted)"
      }
    }, `${pf.properties} properties · ${pf.units} units across Kuwait`)), mode !== "mobile" && e("div", {
      style: {
        display: "flex",
        gap: 10
      }
    }, e(Button, {
      variant: "outline",
      icon: "CloudDownload"
    }, "Export"), e(Button, {
      variant: "primary",
      icon: "AddCircle"
    }, "Add property"))),
    // KPI row
    e("div", {
      className: "pd-stat-grid",
      style: {
        marginBottom: 26
      }
    }, stats.map((s, i) => e(StatCard, Object.assign({
      key: i
    }, s)))),
    // section header
    e("div", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        marginBottom: 14,
        flexWrap: "wrap"
      }
    }, e("h2", {
      style: {
        margin: 0,
        fontSize: "var(--fs-h4)",
        fontWeight: 700,
        color: "var(--text-strong)"
      }
    }, "By property"), mode !== "mobile" && e("div", {
      style: {
        display: "flex",
        gap: 8,
        alignItems: "center"
      }
    }, e(Tag, {
      caret: true
    }, "All areas"), e(IconButton, {
      name: "SwapVertical",
      variant: "outline",
      label: "Sort",
      size: "sm"
    }))),
    // property grid
    e("div", {
      className: "pd-prop-grid"
    }, D.properties.map(p => e(PropertyCard, {
      key: p.id,
      p,
      onOpen,
      showTrend
    }))));
  }

  /* ===================== PROPERTY DETAIL ===================== */
  function DetailCard({
    title,
    actions,
    children,
    pad = 18
  }) {
    return e("div", {
      style: {
        background: "var(--surface-card)",
        border: "1px solid var(--border-hairline)",
        borderRadius: "var(--radius-lg)",
        boxShadow: "var(--elevation-card)",
        overflow: "hidden"
      }
    }, title && e("div", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "15px 18px",
        borderBottom: "1px solid var(--border-hairline)"
      }
    }, e("span", {
      style: {
        fontSize: "var(--fs-h4)",
        fontWeight: 700,
        color: "var(--text-strong)"
      }
    }, title), actions), e("div", {
      style: {
        padding: pad
      }
    }, children));
  }
  function MeterRow({
    icon,
    color,
    label,
    reading,
    unit,
    delta
  }) {
    return e("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 0"
      }
    }, e("span", {
      style: {
        width: 38,
        height: 38,
        flex: "none",
        borderRadius: "var(--radius-sm)",
        background: "var(--surface-sunken)",
        color,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center"
      }
    }, e(Icon, {
      name: icon,
      size: 19
    })), e("div", {
      style: {
        flex: 1
      }
    }, e("div", {
      style: {
        fontSize: 13,
        fontWeight: 600,
        color: "var(--text-strong)"
      }
    }, label), e("div", {
      style: {
        fontSize: 11.5,
        color: "var(--text-muted)",
        marginTop: 1
      }
    }, `${delta} ${unit} this month`)), e("div", {
      style: {
        textAlign: "right"
      }
    }, e("span", {
      style: {
        fontSize: 17,
        fontWeight: 800,
        color: "var(--text-strong)",
        fontVariantNumeric: "tabular-nums"
      }
    }, fmt0(reading)), e("span", {
      style: {
        fontSize: 11,
        color: "var(--text-muted)",
        marginLeft: 3
      }
    }, unit)));
  }
  function PropertyDetail({
    p,
    onBack,
    onOpenInvoice,
    mode
  }) {
    const D = window.PD_DATA;
    const dt = delta(p.trend);
    const stats = [{
      label: "Collected (MTD)",
      value: fmt0(p.collected),
      unit: "KD",
      icon: "Receipt",
      delta: dt.txt,
      deltaDir: dt.dir
    }, {
      label: "Outstanding",
      value: fmt0(p.outstanding),
      unit: "KD",
      icon: "Flag"
    }, {
      label: "Overdue",
      value: String(p.overdueCount),
      unit: p.overdueCount === 1 ? "invoice" : "invoices",
      icon: "Flash"
    }, {
      label: "Active contracts",
      value: String(p.contracts),
      icon: "DocumentText"
    }];
    return e("div", null,
    // back + breadcrumb
    e("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 6,
        marginBottom: 16,
        fontSize: 13,
        color: "var(--text-muted)"
      }
    }, e("button", {
      onClick: onBack,
      style: {
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        border: "none",
        background: "transparent",
        cursor: "pointer",
        color: "var(--text-muted)",
        font: "inherit",
        fontWeight: 600,
        padding: 0
      }
    }, e(Icon, {
      name: "ChevronBack",
      size: 15
    }), "Properties"), e("span", {
      style: {
        opacity: 0.5
      }
    }, "/"), e("span", {
      style: {
        color: "var(--text-strong)",
        fontWeight: 600
      }
    }, p.name)),
    // hero header
    e("div", {
      className: "pd-hero",
      style: {
        background: "var(--surface-card)",
        border: "1px solid var(--border-hairline)",
        borderRadius: "var(--radius-lg)",
        boxShadow: "var(--elevation-card)",
        padding: 22,
        marginBottom: 22,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 20,
        flexWrap: "wrap"
      }
    }, e("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 16,
        minWidth: 0
      }
    }, e(Glyph, {
      tone: p.tone,
      size: 60,
      icon: 26
    }), e("div", {
      style: {
        minWidth: 0
      }
    }, e("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        flexWrap: "wrap"
      }
    }, e("h1", {
      style: {
        margin: 0,
        fontSize: mode === "mobile" ? 24 : 30,
        fontWeight: 700,
        letterSpacing: "-0.02em",
        color: "var(--text-strong)"
      }
    }, p.name), e(Badge, {
      tone: typeTone(p.type)
    }, p.type)), e("div", {
      style: {
        marginTop: 5,
        fontSize: "var(--fs-body)",
        color: "var(--text-muted)"
      }
    }, p.area), p.expiring > 0 && e("div", {
      style: {
        marginTop: 8,
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        fontSize: 12.5,
        fontWeight: 600,
        color: "var(--warning)"
      }
    }, e(Icon, {
      name: "Calendar",
      size: 14
    }), `${p.expiring} contract${p.expiring > 1 ? "s" : ""} expiring in 60 days`))), e("div", {
      style: {
        display: "flex",
        gap: 22,
        alignItems: "center"
      }
    }, e(Donut, {
      value: p.occupancy,
      color: occTone(p) === "danger" ? "var(--error)" : "var(--accent)",
      sub: "Occupied"
    }), e(Donut, {
      value: p.collectionRate,
      color: "var(--success)",
      sub: "Collected"
    }))),
    // stat row
    e("div", {
      className: "pd-stat-grid",
      style: {
        marginBottom: 22
      }
    }, stats.map((s, i) => e(StatCard, Object.assign({
      key: i
    }, s)))),
    // two-column body
    e("div", {
      className: "pd-detail-grid"
    }, e("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 22,
        minWidth: 0
      }
    }, e(DetailCard, {
      title: "Collection — last 6 months",
      actions: e("span", {
        style: {
          fontSize: 12,
          color: "var(--text-muted)",
          fontWeight: 600
        }
      }, "KD per month")
    }, e(BarChart, {
      data: p.trend,
      labels: D.months
    })), e(DetailCard, {
      title: "Recent invoices",
      pad: 0,
      actions: e(Button, {
        variant: "ghost",
        size: "sm",
        iconAfter: "ChevronForward"
      }, "View all")
    }, e(Table, {
      columns: [{
        key: "no",
        header: "Invoice",
        render: r => `№${r.no}`
      }, {
        key: "unit",
        header: "Unit"
      }, {
        key: "tenant",
        header: "Tenant"
      }, {
        key: "amount",
        header: "Amount",
        align: "end",
        nowrap: true,
        render: r => `${fmt3(r.amount)} KD`
      }, {
        key: "status",
        header: "Status",
        align: "end",
        render: r => e(Badge, {
          tone: r.tone,
          dot: true
        }, r.status)
      }],
      rows: p.invoices,
      onRowClick: r => onOpenInvoice && onOpenInvoice(Object.assign({
        property: p.name
      }, r))
    }))), e("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 22,
        minWidth: 0
      }
    }, e(DetailCard, {
      title: "Outstanding"
    }, e("div", {
      style: {
        display: "flex",
        alignItems: "baseline",
        gap: 6
      }
    }, e("span", {
      style: {
        fontSize: 30,
        fontWeight: 900,
        letterSpacing: "-0.02em",
        color: p.outstanding > 0 ? "var(--text-strong)" : "var(--success)"
      }
    }, fmt3(p.outstanding)), e("span", {
      style: {
        fontSize: 14,
        fontWeight: 600,
        color: "var(--text-muted)"
      }
    }, "KD")), e("div", {
      style: {
        marginTop: 4,
        fontSize: 13,
        color: "var(--text-muted)"
      }
    }, p.overdueCount ? `Incl. ${fmt3(p.overdueValue)} KD overdue (${p.overdueCount})` : "No overdue balances"), e("div", {
      style: {
        marginTop: 14
      }
    }, e("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        marginBottom: 6,
        fontSize: 12,
        fontWeight: 600,
        color: "var(--text-muted)"
      }
    }, e("span", null, "Billed this month"), e("span", {
      style: {
        color: "var(--text-strong)"
      }
    }, `${fmt0(p.billed)} KD`)), e("div", {
      style: {
        height: 8,
        background: "var(--fill-soft)",
        borderRadius: 999,
        overflow: "hidden",
        display: "flex"
      }
    }, e("div", {
      style: {
        width: `${p.collectionRate}%`,
        background: "var(--success)"
      }
    }), e("div", {
      style: {
        flex: 1,
        background: "var(--warning)"
      }
    })), e("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        marginTop: 6,
        fontSize: 11.5,
        color: "var(--text-muted)"
      }
    }, e("span", null, `Collected ${p.collectionRate}%`), e("span", null, `Pending ${100 - p.collectionRate}%`)))), e(DetailCard, {
      title: "Utility meters"
    }, e("div", {
      style: {
        display: "flex",
        flexDirection: "column"
      }
    }, e(MeterRow, {
      icon: "Water",
      color: "var(--info)",
      label: "Water",
      reading: p.meters.water.reading,
      unit: p.meters.water.unit,
      delta: p.meters.water.delta
    }), e("div", {
      style: {
        borderTop: "1px solid var(--border-hairline)"
      }
    }), e(MeterRow, {
      icon: "Flash",
      color: "var(--warning)",
      label: "Electricity",
      reading: p.meters.electricity.reading,
      unit: p.meters.electricity.unit,
      delta: p.meters.electricity.delta
    }))), e(DetailCard, {
      title: "Units"
    }, e("div", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between"
      }
    }, e("div", null, e("div", {
      style: {
        fontSize: 30,
        fontWeight: 900,
        color: "var(--text-strong)",
        letterSpacing: "-0.02em"
      }
    }, `${p.occupied}/${p.units}`), e("div", {
      style: {
        fontSize: 13,
        color: "var(--text-muted)",
        marginTop: 2
      }
    }, `${p.units - p.occupied} vacant`)), e(Donut, {
      value: p.occupancy,
      size: 72,
      stroke: 8,
      color: occTone(p) === "danger" ? "var(--error)" : "var(--accent)"
    }))))));
  }
  window.PDScreens = {
    Portfolio,
    PropertyDetail
  };
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/property-dashboard/screens.jsx", error: String((e && e.message) || e) }); }

// ui_kits/property-dashboard/tweaks-panel.jsx
try { (() => {
// @ds-adherence-ignore -- omelette starter scaffold (raw elements/hex/px by design)

/* BEGIN USAGE */
// tweaks-panel.jsx
// Reusable Tweaks shell + form-control helpers.
// Exports (to window): useTweaks, TweaksPanel, TweakSection, TweakRow, TweakSlider,
//   TweakToggle, TweakRadio, TweakSelect, TweakText, TweakNumber, TweakColor, TweakButton.
//
// Owns the host protocol (listens for __activate_edit_mode / __deactivate_edit_mode,
// posts __edit_mode_available / __edit_mode_set_keys / __edit_mode_dismissed) so
// individual prototypes don't re-roll it. Ships a consistent set of controls so you
// don't hand-draw <input type="range">, segmented radios, steppers, etc.
//
// Usage (in an HTML file that loads React + Babel):
//
//   const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
//     "primaryColor": "#D97757",
//     "palette": ["#D97757", "#29261b", "#f6f4ef"],
//     "fontSize": 16,
//     "density": "regular",
//     "dark": false
//   }/*EDITMODE-END*/;
//
//   function App() {
//     const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
//     return (
//       <div style={{ fontSize: t.fontSize, color: t.primaryColor }}>
//         Hello
//         <TweaksPanel>
//           <TweakSection label="Typography" />
//           <TweakSlider label="Font size" value={t.fontSize} min={10} max={32} unit="px"
//                        onChange={(v) => setTweak('fontSize', v)} />
//           <TweakRadio  label="Density" value={t.density}
//                        options={['compact', 'regular', 'comfy']}
//                        onChange={(v) => setTweak('density', v)} />
//           <TweakSection label="Theme" />
//           <TweakColor  label="Primary" value={t.primaryColor}
//                        options={['#D97757', '#2A6FDB', '#1F8A5B', '#7A5AE0']}
//                        onChange={(v) => setTweak('primaryColor', v)} />
//           <TweakColor  label="Palette" value={t.palette}
//                        options={[['#D97757', '#29261b', '#f6f4ef'],
//                                  ['#475569', '#0f172a', '#f1f5f9']]}
//                        onChange={(v) => setTweak('palette', v)} />
//           <TweakToggle label="Dark mode" value={t.dark}
//                        onChange={(v) => setTweak('dark', v)} />
//         </TweaksPanel>
//       </div>
//     );
//   }
//
// TweakRadio is the segmented control for 2–3 short options (auto-falls-back to
// TweakSelect past ~16/~10 chars per label); reach for TweakSelect directly when
// options are many or long. For color tweaks always curate 3-4 options rather than
// a free picker; an option can also be a whole 2–5 color palette (the stored value
// is the array). The Tweak* controls are a floor, not a ceiling — build custom
// controls inside the panel if a tweak calls for UI they don't cover.
/* END USAGE */
// ─────────────────────────────────────────────────────────────────────────────

const __TWEAKS_STYLE = `
  .twk-panel{position:fixed;right:16px;bottom:16px;z-index:2147483646;width:280px;
    max-height:calc(100vh - 32px);display:flex;flex-direction:column;
    transform:scale(var(--dc-inv-zoom,1));transform-origin:bottom right;
    background:rgba(250,249,247,.78);color:#29261b;
    -webkit-backdrop-filter:blur(24px) saturate(160%);backdrop-filter:blur(24px) saturate(160%);
    border:.5px solid rgba(255,255,255,.6);border-radius:14px;
    box-shadow:0 1px 0 rgba(255,255,255,.5) inset,0 12px 40px rgba(0,0,0,.18);
    font:11.5px/1.4 ui-sans-serif,system-ui,-apple-system,sans-serif;overflow:hidden}
  .twk-hd{display:flex;align-items:center;justify-content:space-between;
    padding:10px 8px 10px 14px;cursor:move;user-select:none}
  .twk-hd b{font-size:12px;font-weight:600;letter-spacing:.01em}
  .twk-x{appearance:none;border:0;background:transparent;color:rgba(41,38,27,.55);
    width:22px;height:22px;border-radius:6px;cursor:default;font-size:13px;line-height:1}
  .twk-x:hover{background:rgba(0,0,0,.06);color:#29261b}
  .twk-body{padding:2px 14px 14px;display:flex;flex-direction:column;gap:10px;
    overflow-y:auto;overflow-x:hidden;min-height:0;
    scrollbar-width:thin;scrollbar-color:rgba(0,0,0,.15) transparent}
  .twk-body::-webkit-scrollbar{width:8px}
  .twk-body::-webkit-scrollbar-track{background:transparent;margin:2px}
  .twk-body::-webkit-scrollbar-thumb{background:rgba(0,0,0,.15);border-radius:4px;
    border:2px solid transparent;background-clip:content-box}
  .twk-body::-webkit-scrollbar-thumb:hover{background:rgba(0,0,0,.25);
    border:2px solid transparent;background-clip:content-box}
  .twk-row{display:flex;flex-direction:column;gap:5px}
  .twk-row-h{flex-direction:row;align-items:center;justify-content:space-between;gap:10px}
  .twk-lbl{display:flex;justify-content:space-between;align-items:baseline;
    color:rgba(41,38,27,.72)}
  .twk-lbl>span:first-child{font-weight:500}
  .twk-val{color:rgba(41,38,27,.5);font-variant-numeric:tabular-nums}

  .twk-sect{font-size:10px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;
    color:rgba(41,38,27,.45);padding:10px 0 0}
  .twk-sect:first-child{padding-top:0}

  .twk-field{appearance:none;box-sizing:border-box;width:100%;min-width:0;height:26px;padding:0 8px;
    border:.5px solid rgba(0,0,0,.1);border-radius:7px;
    background:rgba(255,255,255,.6);color:inherit;font:inherit;outline:none}
  .twk-field:focus{border-color:rgba(0,0,0,.25);background:rgba(255,255,255,.85)}
  select.twk-field{padding-right:22px;
    background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'><path fill='rgba(0,0,0,.5)' d='M0 0h10L5 6z'/></svg>");
    background-repeat:no-repeat;background-position:right 8px center}

  .twk-slider{appearance:none;-webkit-appearance:none;width:100%;height:4px;margin:6px 0;
    border-radius:999px;background:rgba(0,0,0,.12);outline:none}
  .twk-slider::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;
    width:14px;height:14px;border-radius:50%;background:#fff;
    border:.5px solid rgba(0,0,0,.12);box-shadow:0 1px 3px rgba(0,0,0,.2);cursor:default}
  .twk-slider::-moz-range-thumb{width:14px;height:14px;border-radius:50%;
    background:#fff;border:.5px solid rgba(0,0,0,.12);box-shadow:0 1px 3px rgba(0,0,0,.2);cursor:default}

  .twk-seg{position:relative;display:flex;padding:2px;border-radius:8px;
    background:rgba(0,0,0,.06);user-select:none}
  .twk-seg-thumb{position:absolute;top:2px;bottom:2px;border-radius:6px;
    background:rgba(255,255,255,.9);box-shadow:0 1px 2px rgba(0,0,0,.12);
    transition:left .15s cubic-bezier(.3,.7,.4,1),width .15s}
  .twk-seg.dragging .twk-seg-thumb{transition:none}
  .twk-seg button{appearance:none;position:relative;z-index:1;flex:1;border:0;
    background:transparent;color:inherit;font:inherit;font-weight:500;min-height:22px;
    border-radius:6px;cursor:default;padding:4px 6px;line-height:1.2;
    overflow-wrap:anywhere}

  .twk-toggle{position:relative;width:32px;height:18px;border:0;border-radius:999px;
    background:rgba(0,0,0,.15);transition:background .15s;cursor:default;padding:0}
  .twk-toggle[data-on="1"]{background:#34c759}
  .twk-toggle i{position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;
    background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .15s}
  .twk-toggle[data-on="1"] i{transform:translateX(14px)}

  .twk-num{display:flex;align-items:center;box-sizing:border-box;min-width:0;height:26px;padding:0 0 0 8px;
    border:.5px solid rgba(0,0,0,.1);border-radius:7px;background:rgba(255,255,255,.6)}
  .twk-num-lbl{font-weight:500;color:rgba(41,38,27,.6);cursor:ew-resize;
    user-select:none;padding-right:8px}
  .twk-num input{flex:1;min-width:0;height:100%;border:0;background:transparent;
    font:inherit;font-variant-numeric:tabular-nums;text-align:right;padding:0 8px 0 0;
    outline:none;color:inherit;-moz-appearance:textfield}
  .twk-num input::-webkit-inner-spin-button,.twk-num input::-webkit-outer-spin-button{
    -webkit-appearance:none;margin:0}
  .twk-num-unit{padding-right:8px;color:rgba(41,38,27,.45)}

  .twk-btn{appearance:none;height:26px;padding:0 12px;border:0;border-radius:7px;
    background:rgba(0,0,0,.78);color:#fff;font:inherit;font-weight:500;cursor:default}
  .twk-btn:hover{background:rgba(0,0,0,.88)}
  .twk-btn.secondary{background:rgba(0,0,0,.06);color:inherit}
  .twk-btn.secondary:hover{background:rgba(0,0,0,.1)}

  .twk-swatch{appearance:none;-webkit-appearance:none;width:56px;height:22px;
    border:.5px solid rgba(0,0,0,.1);border-radius:6px;padding:0;cursor:default;
    background:transparent;flex-shrink:0}
  .twk-swatch::-webkit-color-swatch-wrapper{padding:0}
  .twk-swatch::-webkit-color-swatch{border:0;border-radius:5.5px}
  .twk-swatch::-moz-color-swatch{border:0;border-radius:5.5px}

  .twk-chips{display:flex;gap:6px}
  .twk-chip{position:relative;appearance:none;flex:1;min-width:0;height:46px;
    padding:0;border:0;border-radius:6px;overflow:hidden;cursor:default;
    box-shadow:0 0 0 .5px rgba(0,0,0,.12),0 1px 2px rgba(0,0,0,.06);
    transition:transform .12s cubic-bezier(.3,.7,.4,1),box-shadow .12s}
  .twk-chip:hover{transform:translateY(-1px);
    box-shadow:0 0 0 .5px rgba(0,0,0,.18),0 4px 10px rgba(0,0,0,.12)}
  .twk-chip[data-on="1"]{box-shadow:0 0 0 1.5px rgba(0,0,0,.85),
    0 2px 6px rgba(0,0,0,.15)}
  .twk-chip>span{position:absolute;top:0;bottom:0;right:0;width:34%;
    display:flex;flex-direction:column;box-shadow:-1px 0 0 rgba(0,0,0,.1)}
  .twk-chip>span>i{flex:1;box-shadow:0 -1px 0 rgba(0,0,0,.1)}
  .twk-chip>span>i:first-child{box-shadow:none}
  .twk-chip svg{position:absolute;top:6px;left:6px;width:13px;height:13px;
    filter:drop-shadow(0 1px 1px rgba(0,0,0,.3))}
`;

// ── useTweaks ───────────────────────────────────────────────────────────────
// Single source of truth for tweak values. setTweak persists via the host
// (__edit_mode_set_keys → host rewrites the EDITMODE block on disk).
function useTweaks(defaults) {
  const [values, setValues] = React.useState(defaults);
  // Accepts either setTweak('key', value) or setTweak({ key: value, ... }) so a
  // useState-style call doesn't write a "[object Object]" key into the persisted
  // JSON block.
  const setTweak = React.useCallback((keyOrEdits, val) => {
    const edits = typeof keyOrEdits === 'object' && keyOrEdits !== null ? keyOrEdits : {
      [keyOrEdits]: val
    };
    setValues(prev => ({
      ...prev,
      ...edits
    }));
    window.parent.postMessage({
      type: '__edit_mode_set_keys',
      edits
    }, '*');
    // Same-window signal so in-page listeners (deck-stage rail thumbnails)
    // can react — the parent message only reaches the host, not peers.
    window.dispatchEvent(new CustomEvent('tweakchange', {
      detail: edits
    }));
  }, []);
  return [values, setTweak];
}

// ── TweaksPanel ─────────────────────────────────────────────────────────────
// Floating shell. Registers the protocol listener BEFORE announcing
// availability — if the announce ran first, the host's activate could land
// before our handler exists and the toolbar toggle would silently no-op.
// The close button posts __edit_mode_dismissed so the host's toolbar toggle
// flips off in lockstep; the host echoes __deactivate_edit_mode back which
// is what actually hides the panel.
function TweaksPanel({
  title = 'Tweaks',
  children
}) {
  const [open, setOpen] = React.useState(false);
  const dragRef = React.useRef(null);
  const offsetRef = React.useRef({
    x: 16,
    y: 16
  });
  const PAD = 16;
  const clampToViewport = React.useCallback(() => {
    const panel = dragRef.current;
    if (!panel) return;
    const w = panel.offsetWidth,
      h = panel.offsetHeight;
    const maxRight = Math.max(PAD, window.innerWidth - w - PAD);
    const maxBottom = Math.max(PAD, window.innerHeight - h - PAD);
    offsetRef.current = {
      x: Math.min(maxRight, Math.max(PAD, offsetRef.current.x)),
      y: Math.min(maxBottom, Math.max(PAD, offsetRef.current.y))
    };
    panel.style.right = offsetRef.current.x + 'px';
    panel.style.bottom = offsetRef.current.y + 'px';
  }, []);
  React.useEffect(() => {
    if (!open) return;
    clampToViewport();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', clampToViewport);
      return () => window.removeEventListener('resize', clampToViewport);
    }
    const ro = new ResizeObserver(clampToViewport);
    ro.observe(document.documentElement);
    return () => ro.disconnect();
  }, [open, clampToViewport]);
  React.useEffect(() => {
    const onMsg = e => {
      const t = e?.data?.type;
      if (t === '__activate_edit_mode') setOpen(true);else if (t === '__deactivate_edit_mode') setOpen(false);
    };
    window.addEventListener('message', onMsg);
    window.parent.postMessage({
      type: '__edit_mode_available'
    }, '*');
    return () => window.removeEventListener('message', onMsg);
  }, []);
  const dismiss = () => {
    setOpen(false);
    window.parent.postMessage({
      type: '__edit_mode_dismissed'
    }, '*');
  };
  const onDragStart = e => {
    const panel = dragRef.current;
    if (!panel) return;
    const r = panel.getBoundingClientRect();
    const sx = e.clientX,
      sy = e.clientY;
    const startRight = window.innerWidth - r.right;
    const startBottom = window.innerHeight - r.bottom;
    const move = ev => {
      offsetRef.current = {
        x: startRight - (ev.clientX - sx),
        y: startBottom - (ev.clientY - sy)
      };
      clampToViewport();
    };
    const up = () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  };
  if (!open) return null;
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("style", null, __TWEAKS_STYLE), /*#__PURE__*/React.createElement("div", {
    ref: dragRef,
    className: "twk-panel",
    "data-omelette-chrome": "",
    style: {
      right: offsetRef.current.x,
      bottom: offsetRef.current.y
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "twk-hd",
    onMouseDown: onDragStart
  }, /*#__PURE__*/React.createElement("b", null, title), /*#__PURE__*/React.createElement("button", {
    className: "twk-x",
    "aria-label": "Close tweaks",
    onMouseDown: e => e.stopPropagation(),
    onClick: dismiss
  }, "\u2715")), /*#__PURE__*/React.createElement("div", {
    className: "twk-body"
  }, children)));
}

// ── Layout helpers ──────────────────────────────────────────────────────────

function TweakSection({
  label,
  children
}) {
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "twk-sect"
  }, label), children);
}
function TweakRow({
  label,
  value,
  children,
  inline = false
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: inline ? 'twk-row twk-row-h' : 'twk-row'
  }, /*#__PURE__*/React.createElement("div", {
    className: "twk-lbl"
  }, /*#__PURE__*/React.createElement("span", null, label), value != null && /*#__PURE__*/React.createElement("span", {
    className: "twk-val"
  }, value)), children);
}

// ── Controls ────────────────────────────────────────────────────────────────

function TweakSlider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  unit = '',
  onChange
}) {
  return /*#__PURE__*/React.createElement(TweakRow, {
    label: label,
    value: `${value}${unit}`
  }, /*#__PURE__*/React.createElement("input", {
    type: "range",
    className: "twk-slider",
    min: min,
    max: max,
    step: step,
    value: value,
    onChange: e => onChange(Number(e.target.value))
  }));
}
function TweakToggle({
  label,
  value,
  onChange
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "twk-row twk-row-h"
  }, /*#__PURE__*/React.createElement("div", {
    className: "twk-lbl"
  }, /*#__PURE__*/React.createElement("span", null, label)), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "twk-toggle",
    "data-on": value ? '1' : '0',
    role: "switch",
    "aria-checked": !!value,
    onClick: () => onChange(!value)
  }, /*#__PURE__*/React.createElement("i", null)));
}
function TweakRadio({
  label,
  value,
  options,
  onChange
}) {
  const trackRef = React.useRef(null);
  const [dragging, setDragging] = React.useState(false);
  // The active value is read by pointer-move handlers attached for the lifetime
  // of a drag — ref it so a stale closure doesn't fire onChange for every move.
  const valueRef = React.useRef(value);
  valueRef.current = value;

  // Segments wrap mid-word once per-segment width runs out. The track is
  // ~248px (280 panel − 28 body pad − 4 seg pad), each button loses 12px
  // to its own padding, and 11.5px system-ui averages ~6.3px/char — so 2
  // options fit ~16 chars each, 3 fit ~10. Past that (or >3 options), fall
  // back to a dropdown rather than wrap.
  const labelLen = o => String(typeof o === 'object' ? o.label : o).length;
  const maxLen = options.reduce((m, o) => Math.max(m, labelLen(o)), 0);
  const fitsAsSegments = maxLen <= ({
    2: 16,
    3: 10
  }[options.length] ?? 0);
  if (!fitsAsSegments) {
    // <select> emits strings — map back to the original option value so the
    // fallback stays type-preserving (numbers, booleans) like the segment path.
    const resolve = s => {
      const m = options.find(o => String(typeof o === 'object' ? o.value : o) === s);
      return m === undefined ? s : typeof m === 'object' ? m.value : m;
    };
    return /*#__PURE__*/React.createElement(TweakSelect, {
      label: label,
      value: value,
      options: options,
      onChange: s => onChange(resolve(s))
    });
  }
  const opts = options.map(o => typeof o === 'object' ? o : {
    value: o,
    label: o
  });
  const idx = Math.max(0, opts.findIndex(o => o.value === value));
  const n = opts.length;
  const segAt = clientX => {
    const r = trackRef.current.getBoundingClientRect();
    const inner = r.width - 4;
    const i = Math.floor((clientX - r.left - 2) / inner * n);
    return opts[Math.max(0, Math.min(n - 1, i))].value;
  };
  const onPointerDown = e => {
    setDragging(true);
    const v0 = segAt(e.clientX);
    if (v0 !== valueRef.current) onChange(v0);
    const move = ev => {
      if (!trackRef.current) return;
      const v = segAt(ev.clientX);
      if (v !== valueRef.current) onChange(v);
    };
    const up = () => {
      setDragging(false);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  return /*#__PURE__*/React.createElement(TweakRow, {
    label: label
  }, /*#__PURE__*/React.createElement("div", {
    ref: trackRef,
    role: "radiogroup",
    onPointerDown: onPointerDown,
    className: dragging ? 'twk-seg dragging' : 'twk-seg'
  }, /*#__PURE__*/React.createElement("div", {
    className: "twk-seg-thumb",
    style: {
      left: `calc(2px + ${idx} * (100% - 4px) / ${n})`,
      width: `calc((100% - 4px) / ${n})`
    }
  }), opts.map(o => /*#__PURE__*/React.createElement("button", {
    key: o.value,
    type: "button",
    role: "radio",
    "aria-checked": o.value === value
  }, o.label))));
}
function TweakSelect({
  label,
  value,
  options,
  onChange
}) {
  return /*#__PURE__*/React.createElement(TweakRow, {
    label: label
  }, /*#__PURE__*/React.createElement("select", {
    className: "twk-field",
    value: value,
    onChange: e => onChange(e.target.value)
  }, options.map(o => {
    const v = typeof o === 'object' ? o.value : o;
    const l = typeof o === 'object' ? o.label : o;
    return /*#__PURE__*/React.createElement("option", {
      key: v,
      value: v
    }, l);
  })));
}
function TweakText({
  label,
  value,
  placeholder,
  onChange
}) {
  return /*#__PURE__*/React.createElement(TweakRow, {
    label: label
  }, /*#__PURE__*/React.createElement("input", {
    className: "twk-field",
    type: "text",
    value: value,
    placeholder: placeholder,
    onChange: e => onChange(e.target.value)
  }));
}
function TweakNumber({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange
}) {
  const clamp = n => {
    if (min != null && n < min) return min;
    if (max != null && n > max) return max;
    return n;
  };
  const startRef = React.useRef({
    x: 0,
    val: 0
  });
  const onScrubStart = e => {
    e.preventDefault();
    startRef.current = {
      x: e.clientX,
      val: value
    };
    const decimals = (String(step).split('.')[1] || '').length;
    const move = ev => {
      const dx = ev.clientX - startRef.current.x;
      const raw = startRef.current.val + dx * step;
      const snapped = Math.round(raw / step) * step;
      onChange(clamp(Number(snapped.toFixed(decimals))));
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "twk-num"
  }, /*#__PURE__*/React.createElement("span", {
    className: "twk-num-lbl",
    onPointerDown: onScrubStart
  }, label), /*#__PURE__*/React.createElement("input", {
    type: "number",
    value: value,
    min: min,
    max: max,
    step: step,
    onChange: e => onChange(clamp(Number(e.target.value)))
  }), unit && /*#__PURE__*/React.createElement("span", {
    className: "twk-num-unit"
  }, unit));
}

// Relative-luminance contrast pick — checkmarks drawn over a swatch need to
// read on both #111 and #fafafa without per-option configuration. Hex input
// only (#rgb / #rrggbb); named or rgb()/hsl() colors fall through to "light".
function __twkIsLight(hex) {
  const h = String(hex).replace('#', '');
  const x = h.length === 3 ? h.replace(/./g, c => c + c) : h.padEnd(6, '0');
  const n = parseInt(x.slice(0, 6), 16);
  if (Number.isNaN(n)) return true;
  const r = n >> 16 & 255,
    g = n >> 8 & 255,
    b = n & 255;
  return r * 299 + g * 587 + b * 114 > 148000;
}
const __TwkCheck = ({
  light
}) => /*#__PURE__*/React.createElement("svg", {
  viewBox: "0 0 14 14",
  "aria-hidden": "true"
}, /*#__PURE__*/React.createElement("path", {
  d: "M3 7.2 5.8 10 11 4.2",
  fill: "none",
  strokeWidth: "2.2",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  stroke: light ? 'rgba(0,0,0,.78)' : '#fff'
}));

// TweakColor — curated color/palette picker. Each option is either a single
// hex string or an array of 1-5 hex strings; the card adapts — a lone color
// renders solid, a palette renders colors[0] as the hero (left ~2/3) with the
// rest stacked in a sharp column on the right. onChange emits the
// option in the shape it was passed (string stays string, array stays array).
// Without options it falls back to the native color input for back-compat.
function TweakColor({
  label,
  value,
  options,
  onChange
}) {
  if (!options || !options.length) {
    return /*#__PURE__*/React.createElement("div", {
      className: "twk-row twk-row-h"
    }, /*#__PURE__*/React.createElement("div", {
      className: "twk-lbl"
    }, /*#__PURE__*/React.createElement("span", null, label)), /*#__PURE__*/React.createElement("input", {
      type: "color",
      className: "twk-swatch",
      value: value,
      onChange: e => onChange(e.target.value)
    }));
  }
  // Native <input type=color> emits lowercase hex per the HTML spec, so
  // compare case-insensitively. String() guards JSON.stringify(undefined),
  // which returns the primitive undefined (no .toLowerCase).
  const key = o => String(JSON.stringify(o)).toLowerCase();
  const cur = key(value);
  return /*#__PURE__*/React.createElement(TweakRow, {
    label: label
  }, /*#__PURE__*/React.createElement("div", {
    className: "twk-chips",
    role: "radiogroup"
  }, options.map((o, i) => {
    const colors = Array.isArray(o) ? o : [o];
    const [hero, ...rest] = colors;
    const sup = rest.slice(0, 4);
    const on = key(o) === cur;
    return /*#__PURE__*/React.createElement("button", {
      key: i,
      type: "button",
      className: "twk-chip",
      role: "radio",
      "aria-checked": on,
      "data-on": on ? '1' : '0',
      "aria-label": colors.join(', '),
      title: colors.join(' · '),
      style: {
        background: hero
      },
      onClick: () => onChange(o)
    }, sup.length > 0 && /*#__PURE__*/React.createElement("span", null, sup.map((c, j) => /*#__PURE__*/React.createElement("i", {
      key: j,
      style: {
        background: c
      }
    }))), on && /*#__PURE__*/React.createElement(__TwkCheck, {
      light: __twkIsLight(hero)
    }));
  })));
}
function TweakButton({
  label,
  onClick,
  secondary = false
}) {
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: secondary ? 'twk-btn secondary' : 'twk-btn',
    onClick: onClick
  }, label);
}
Object.assign(window, {
  useTweaks,
  TweaksPanel,
  TweakSection,
  TweakRow,
  TweakSlider,
  TweakToggle,
  TweakRadio,
  TweakSelect,
  TweakText,
  TweakNumber,
  TweakColor,
  TweakButton
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/property-dashboard/tweaks-panel.jsx", error: String((e && e.message) || e) }); }

// ui_kits/tenant-app/data.js
try { (() => {
// Warba Tenant App — sample data (fictional)
window.TENANT_DATA = {
  tenant: {
    name: "Ahmad Saleh",
    unit: "Khaitan 13 · Unit 4"
  },
  balance: "468.500",
  invoices: [{
    id: "1042",
    no: "Invoice №1042",
    type: "Rent",
    typeIcon: "Receipt",
    period: "March 2025",
    due: "05 Mar 2025",
    amount: "450.000",
    status: "Paid",
    tone: "success"
  }, {
    id: "1043",
    no: "Invoice №1043",
    type: "Water",
    typeIcon: "Water",
    period: "March 2025",
    due: "10 Mar 2025",
    amount: "18.500",
    status: "Due",
    tone: "warning"
  }, {
    id: "1040",
    no: "Invoice №1040",
    type: "Electricity",
    typeIcon: "Flash",
    period: "February 2025",
    due: "10 Feb 2025",
    amount: "32.750",
    status: "Overdue",
    tone: "danger"
  }, {
    id: "1035",
    no: "Invoice №1035",
    type: "Rent",
    typeIcon: "Receipt",
    period: "February 2025",
    due: "05 Feb 2025",
    amount: "450.000",
    status: "Paid",
    tone: "success"
  }, {
    id: "1030",
    no: "Invoice №1030",
    type: "Rent",
    typeIcon: "Receipt",
    period: "January 2025",
    due: "05 Jan 2025",
    amount: "450.000",
    status: "Paid",
    tone: "success"
  }]
};
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/tenant-app/data.js", error: String((e && e.message) || e) }); }

__ds_ns.Button = __ds_scope.Button;

__ds_ns.IconButton = __ds_scope.IconButton;

__ds_ns.Logo = __ds_scope.Logo;

__ds_ns.Avatar = __ds_scope.Avatar;

__ds_ns.Badge = __ds_scope.Badge;

__ds_ns.Card = __ds_scope.Card;

__ds_ns.Divider = __ds_scope.Divider;

__ds_ns.EmptyState = __ds_scope.EmptyState;

__ds_ns.Pagination = __ds_scope.Pagination;

__ds_ns.StatCard = __ds_scope.StatCard;

__ds_ns.Table = __ds_scope.Table;

__ds_ns.Tag = __ds_scope.Tag;

__ds_ns.Alert = __ds_scope.Alert;

__ds_ns.Modal = __ds_scope.Modal;

__ds_ns.ProgressBar = __ds_scope.ProgressBar;

__ds_ns.Spinner = __ds_scope.Spinner;

__ds_ns.Toast = __ds_scope.Toast;

__ds_ns.Tooltip = __ds_scope.Tooltip;

__ds_ns.Checkbox = __ds_scope.Checkbox;

__ds_ns.Input = __ds_scope.Input;

__ds_ns.Radio = __ds_scope.Radio;

__ds_ns.SearchBox = __ds_scope.SearchBox;

__ds_ns.Select = __ds_scope.Select;

__ds_ns.Switch = __ds_scope.Switch;

__ds_ns.Textarea = __ds_scope.Textarea;

__ds_ns.Icon = __ds_scope.Icon;

__ds_ns.Breadcrumb = __ds_scope.Breadcrumb;

__ds_ns.Tabs = __ds_scope.Tabs;

__ds_ns.TopNav = __ds_scope.TopNav;

})();
