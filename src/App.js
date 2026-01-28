import React, { useState, useEffect } from 'react';
// FIX: Removed direct import of ethers to prevent build/runtime errors.
// We will inject the library via CDN in the useEffect hook.
import { 
  Vote, Heart, ShieldCheck, GraduationCap, Home, FileLock, FileCheck, 
  Wallet, ArrowLeft, ExternalLink, Loader2, ChevronRight, ChevronDown, ChevronUp,
  Clock, User, Hash, Search, Key, X, Server, Globe, Cpu
} from 'lucide-react';

// --- CONFIGURATION ---
const RPC_URL = "https://sepolia.drpc.org"; 

// --- PROJECT DATA ---
const PROJECTS = {
  voting: {
    id: 'voting',
    title: "Decentralized Voting",
    tagline: "Immutable Governance",
    address: "0x417A0f925bbFbce25BAEF43C43f29C5f4Aeb9BAE",
    color: "from-blue-600 to-cyan-500",
    image: "https://files.capexil.org/2024/06/election-cover.jpeg",
    abi: [
      "function vote(uint256 _candidateIndex) public",
      "function getCandidate(uint256 _index) view returns (uint256, string, uint256)",
      "function getNumCandidates() view returns (uint256)",
      "function electionName() view returns (string)",
      "function totalVotes() view returns (uint256)",
      "event VoteCasted(address indexed voter, uint candidateId)"
    ]
  },
  charity: {
    id: 'charity',
    title: "Global Relief Fund",
    tagline: "Transparent Aid",
    address: "0x5E197272E0ae2e9a2d1296b61cb1e053dae82655",
    color: "from-emerald-500 to-green-600",
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=2070&auto=format&fit=crop",
    abi: [
      "function donate() public payable",
      "function withdraw() public",
      "function totalRaised() view returns (uint256)",
      "function getDonations() view returns (tuple(address donor, uint256 amount, uint256 timestamp)[])"
    ]
  },
  verifier: {
    id: 'verifier',
    title: "Digital Certificate Verifier",
    tagline: "On-Chain Authenticity",
    address: "0x070a23B168dfbf4e004E6e9Ba9afC47047C07E74",
    color: "from-orange-500 to-red-500",
    image: "https://thumbs.dreamstime.com/b/person-holding-digital-certificate-glowing-verification-badge-showing-approval-success-s-hands-hold-transparent-device-424041297.jpg",
    abi: [
      "function issueCertificate(string _studentID, string _course) public",
      "function verifyCertificate(bytes32 _hash) view returns (bool)",
      "function generateHash(string _studentID, string _course) pure returns (bytes32)"
    ]
  },
  edutrust: {
    id: 'edutrust',
    title: "EduTrust Protocol",
    tagline: "NFT Diplomas",
    address: "0x5597E64f7B48cB414C04AF3b4ab138A7d46D36ac",
    color: "from-purple-600 to-pink-500",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRb2UdNZN_NouzajJvx04pHNjgPXdb2mMHRnQ&s",
    abi: [
      "function issueCertificate(address student, string metadataURI) public returns (uint256)",
      "function tokenURI(uint256 tokenId) view returns (string)",
      "function ownerOf(uint256 tokenId) view returns (address)"
    ]
  },
  rental: {
    id: 'rental',
    title: "House Rental Portal",
    tagline: "Trustless Escrow",
    address: "0x2C34E027158fEfbbE1f1b10150E08Bbd125f50f0",
    color: "from-amber-500 to-orange-600",
    image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=1973&auto=format&fit=crop",
    abi: [
      "function rentProperty() public payable",
      "function payRent() public payable",
      "function endLeaseAndReturnDeposit() public",
      "function propertyRented() view returns (bool)",
      "function rentAmount() view returns (uint256)",
      "function securityDeposit() view returns (uint256)",
      "function tenant() view returns (address)",
      "function landlord() view returns (address)"
    ]
  },
  vault: {
    id: 'vault',
    title: "Immutable Assignment Vault",
    tagline: "Timestamped Storage",
    address: "0x342fCf6c90d46B98486CFc1bf33A33D8ef62240f",
    color: "from-gray-600 to-gray-800",
    image: "https://lh7-us.googleusercontent.com/zPW-Whm4ftWBKN0oSGpLfODGfdDa5KbCuAlD4NKM9eE8X4BiTnlXuH8myKa3ExN9Qk2-B8pCnPshZbWxWpvd-uMWaaNibsQi4qlbAdgSYaJlXf2nuHDZnBzxlA_rQfGXsGKlIApPiGIDONu1mU5_XZU",
    abi: [
      "function submitAssignment(string _name, string _cid) public",
      "function getAssignment(address _studentAddress) view returns (string, string, uint256)"
    ]
  },
  confcert: {
    id: 'confcert',
    title: "ConfCert Web3",
    tagline: "Event Identity",
    address: "0xC64323fb9e8C51Beee8d79a32790BA04E97F26F8",
    color: "from-indigo-600 to-blue-500",
    image: "https://images.unsplash.com/photo-1544531586-fde5298cdd40?q=80&w=2070&auto=format&fit=crop",
    abi: [
      "function issueConfCert(string _name, string _ipfsHash) public",
      "function getCertificate(uint256 _serialId) view returns (string, string, uint256)"
    ]
  }
};

// --- HELPER: ROBUST CLIPBOARD COPY ---
const copyToClipboard = (text) => {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
};

const fallbackCopy = (text) => {
  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.style.position = "fixed"; 
  textArea.style.left = "-9999px";
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  try {
    document.execCommand('copy');
    alert("Copied to clipboard!");
  } catch (err) {
    console.error('Fallback copy failed', err);
    prompt("Copy manually:", text);
  }
  document.body.removeChild(textArea);
};

// --- HELPER COMPONENTS ---

const InfoModal = ({ type, onClose }) => {
  if (!type) return null;
  const content = {
    tech: {
      title: "Technology Stack",
      icon: <Cpu className="w-6 h-6 text-cyan-400" />,
      body: (
        <ul className="space-y-3 text-sm text-gray-300">
          <li className="flex gap-2"><strong className="text-white">Frontend:</strong> React.js, Tailwind CSS (Glassmorphism UI).</li>
          <li className="flex gap-2"><strong className="text-white">Blockchain:</strong> Ethereum (Sepolia Testnet), Solidity Smart Contracts.</li>
          <li className="flex gap-2"><strong className="text-white">Connection:</strong> Ethers.js v5 (RPC & Wallet Integration).</li>
          <li className="flex gap-2"><strong className="text-white">Storage:</strong> IPFS (InterPlanetary File System) for decentralized file hosting.</li>
        </ul>
      )
    },
    mission: {
      title: "Our Mission",
      icon: <Globe className="w-6 h-6 text-purple-400" />,
      body: (
        <p className="text-sm text-gray-300 leading-relaxed">
          To demonstrate the power of <strong>decentralized infrastructure</strong> in replacing traditional trusted third parties. 
          By utilizing immutable smart contracts, we eliminate the need for database administrators in Voting, Charity, and Certification systems, 
          creating a world where trust is algorithmic, not institutional.
        </p>
      )
    },
    ecosystem: {
      title: "The Ecosystem",
      icon: <Server className="w-6 h-6 text-emerald-400" />,
      body: (
        <div className="space-y-4">
          <p className="text-sm text-gray-300">A unified suite of 7 Interconnected DApps running on the EVM:</p>
          <div className="grid grid-cols-2 gap-2 text-xs font-mono text-gray-400">
            <span className="bg-white/5 p-2 rounded border border-white/5">Governance</span>
            <span className="bg-white/5 p-2 rounded border border-white/5">DeFi / Charity</span>
            <span className="bg-white/5 p-2 rounded border border-white/5">Digital Identity</span>
            <span className="bg-white/5 p-2 rounded border border-white/5">Escrow Logic</span>
          </div>
        </div>
      )
    }
  }[type];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-[#0B0C15] border border-white/10 rounded-2xl w-full max-w-md p-6 relative shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-white"><X className="w-5 h-5" /></button>
        <div className="flex items-center gap-3 mb-4 border-b border-white/5 pb-4">
          <div className="p-2 bg-white/5 rounded-lg">{content.icon}</div>
          <h3 className="text-xl font-bold text-white">{content.title}</h3>
        </div>
        {content.body}
      </div>
    </div>
  );
};

const formatAddr = (addr) => addr ? `${addr.slice(0,6)}...${addr.slice(-4)}` : '';

// --- NAVIGATION & HERO ---

const Nav = ({ wallet, connect, setInfoModal }) => (
  <nav className="fixed top-0 w-full z-50 flex justify-between items-center py-6 px-8 bg-black/80 backdrop-blur-md border-b border-white/5">
    <div className="text-2xl font-black tracking-tighter text-white">MOSKIN<span className="text-red-600">.</span></div>
    <div className="hidden md:flex gap-8 text-sm font-medium text-gray-400">
      <button onClick={() => setInfoModal('tech')} className="hover:text-white transition-colors">Technology</button>
      <button onClick={() => setInfoModal('mission')} className="hover:text-white transition-colors">Mission</button>
      <button onClick={() => setInfoModal('ecosystem')} className="hover:text-white transition-colors">Ecosystem</button>
    </div>
    <button 
      onClick={connect}
      className="bg-white text-black px-6 py-2 rounded-full font-bold text-sm hover:bg-gray-200 transition-colors flex items-center gap-2"
    >
      {wallet ? (
        <><span className="w-2 h-2 rounded-full bg-green-500"></span> {formatAddr(wallet)}</>
      ) : (
        <>Connect <ArrowLeft className="w-4 h-4 rotate-180" /></>
      )}
    </button>
  </nav>
);

const Hero = ({ onExplore }) => (
  <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-black">
    <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,_rgba(255,0,0,0.1),transparent_70%)]"></div>
    <div className="relative z-10 text-center px-4 max-w-5xl mx-auto mt-20">
      <p className="text-gray-500 text-sm tracking-[0.2em] uppercase mb-6 animate-pulse">Go Everywhere Reach Everywhere</p>
      <h1 className="text-8xl md:text-[10rem] font-black text-white leading-none tracking-tighter mb-8 mix-blend-difference">
        BLOCKCHAIN<br/>
        <span className="text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-500">UNIVERSE</span>
      </h1>
      <div className="flex justify-center gap-4">
        <button 
          onClick={onExplore}
          className="group relative px-8 py-4 bg-transparent border border-white/20 rounded-full text-white overflow-hidden hover:border-white/50 transition-all"
        >
          <span className="relative z-10 text-sm font-bold tracking-widest flex items-center gap-2">
            GET STARTED <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </span>
          <div className="absolute inset-0 bg-white/5 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></div>
        </button>
      </div>
    </div>
  </div>
);

const ProjectGrid = ({ selectProject }) => (
  <div className="bg-black py-32 px-6 md:px-12 border-t border-white/10" id="projects">
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-end mb-20">
        <div>
          <h2 className="text-5xl md:text-6xl font-black text-white mb-6">Build without limits</h2>
          <p className="text-gray-400 max-w-xl text-lg">
            Deploy applications of the future. Get all functionality of Ethereum with the power of tamper-proof smart contracts.
          </p>
        </div>
        <div className="hidden md:block text-right">
          <p className="text-gray-500 text-sm font-mono">EVM COMPATIBLE</p>
          <p className="text-gray-500 text-sm font-mono">SEPOLIA NETWORK</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {Object.entries(PROJECTS).map(([key, p], i) => (
          <div 
            key={key}
            onClick={() => selectProject(key)}
            className="group relative h-96 rounded-3xl overflow-hidden cursor-pointer border border-white/10 hover:border-white/30 transition-all"
          >
            <img src={p.image} alt={p.title} className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 group-hover:scale-105 transition-all duration-700" />
            <div className={`absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent`}></div>
            
            <div className="absolute inset-0 p-8 flex flex-col justify-between z-10">
              <div className="flex justify-between">
                <span className="text-xs font-mono text-gray-300 bg-black/50 px-2 py-1 rounded">0{i+1}</span>
                <div className="w-8 h-8 rounded-full bg-white/10 backdrop-blur flex items-center justify-center text-white"><ArrowLeft className="w-4 h-4 rotate-[135deg]" /></div>
              </div>
              <div>
                <h3 className="text-3xl font-bold mb-2 text-white">{p.title}</h3>
                <p className="text-gray-300 text-sm">{p.tagline}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// --- PROJECT INTERFACES ---

const VotingInterface = ({ provider, signer, address }) => {
  const [candidates, setCandidates] = useState([]);
  const [title, setTitle] = useState("");
  
  useEffect(() => {
    const load = async () => {
      if(!provider || !window.ethers) return;
      const contract = new window.ethers.Contract(address, PROJECTS.voting.abi, provider);
      try {
        const name = await contract.electionName();
        const count = await contract.getNumCandidates();
        const arr = [];
        for(let i=0; i<count; i++) {
          const c = await contract.getCandidate(i);
          arr.push({ id: c[0].toString(), name: c[1], votes: c[2].toString() });
        }
        setTitle(name);
        setCandidates(arr);
      } catch(e) {}
    };
    load();
  }, [provider, address]);

  const vote = async (id) => {
    if(!signer) return alert("Connect Wallet");
    const contract = new window.ethers.Contract(address, PROJECTS.voting.abi, signer);
    try { await (await contract.vote(id)).wait(); alert("Voted!"); window.location.reload(); } catch(e) { alert(e.message); }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-4xl font-bold text-white mb-8">{title || "Election System"}</h2>
      <div className="grid gap-4">
        {candidates.map(c => (
          <div key={c.id} className="bg-white/5 border border-white/10 p-6 rounded-2xl flex justify-between items-center hover:bg-white/10 transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-600/20 rounded-full flex items-center justify-center text-blue-400 font-bold text-xl">{c.id}</div>
              <div>
                <h3 className="text-xl font-bold text-white">{c.name}</h3>
                <p className="text-gray-400 text-sm">Votes: {c.votes}</p>
              </div>
            </div>
            <button onClick={() => vote(c.id)} className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-bold transition-colors">
              Vote
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const CharityInterface = ({ provider, signer, address }) => {
  const [total, setTotal] = useState("0");
  const [val, setVal] = useState("0.01");
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const load = async () => {
      if(!provider || !window.ethers) return;
      const contract = new window.ethers.Contract(address, PROJECTS.charity.abi, provider);
      try {
        const t = await contract.totalRaised();
        setTotal(window.ethers.utils.formatEther(t));
        const txs = await contract.getDonations();
        const formattedTxs = txs.map(t => ({
          donor: t.donor,
          amount: window.ethers.utils.formatEther(t.amount),
          time: new Date(t.timestamp * 1000).toLocaleString()
        })).reverse(); 
        setHistory(formattedTxs);
      } catch(e) {}
    };
    if(provider) load();
  }, [provider, address]);

  const donate = async () => {
    if(!signer) return alert("Connect Wallet");
    const contract = new window.ethers.Contract(address, PROJECTS.charity.abi, signer);
    try { await (await contract.donate({ value: window.ethers.utils.parseEther(val) })).wait(); alert("Donated!"); } catch(e) { alert(e.message); }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Donation Card */}
      <div className="text-center bg-emerald-900/10 p-8 rounded-3xl border border-emerald-500/20">
        <div className="mb-8">
          <span className="text-emerald-400 font-mono text-sm tracking-widest uppercase">Total Raised</span>
          <h2 className="text-7xl font-black text-white my-2">{total}<span className="text-2xl text-gray-500 ml-2">ETH</span></h2>
        </div>
        <div className="bg-black/30 border border-white/10 p-2 rounded-full flex items-center max-w-sm mx-auto">
          <input 
            type="text" 
            value={val} 
            onChange={e=>setVal(e.target.value)}
            className="bg-transparent flex-1 text-center text-white font-mono outline-none text-xl"
          />
          <button onClick={donate} className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-full font-bold transition-colors">
            Donate
          </button>
        </div>
      </div>

      {/* Transaction Panel (Dropdown) */}
      <div className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden">
        <button 
          onClick={() => setShowHistory(!showHistory)}
          className="w-full flex justify-between items-center p-4 hover:bg-white/5 transition-colors"
        >
          <span className="font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-400" /> Recent Transactions
          </span>
          {showHistory ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        
        {showHistory && (
          <div className="border-t border-white/10 max-h-60 overflow-y-auto">
            {history.length > 0 ? (
              history.map((tx, i) => (
                <div key={i} className="flex justify-between items-center p-4 border-b border-white/5 last:border-0 hover:bg-white/5">
                  <div className="flex flex-col">
                    <span className="text-white font-mono text-sm">{formatAddr(tx.donor)}</span>
                    <span className="text-xs text-gray-500">{tx.time}</span>
                  </div>
                  <span className="text-emerald-400 font-bold">+{tx.amount} ETH</span>
                </div>
              ))
            ) : (
              <div className="p-4 text-center text-gray-500 text-sm">No donations yet. Be the first!</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const VerifierInterface = ({ provider, signer, address }) => {
  const [mode, setMode] = useState('verify');
  const [sid, setSid] = useState("");
  const [course, setCourse] = useState("");
  const [res, setRes] = useState(null);
  const [hash, setHash] = useState("");

  const run = async () => {
    if(!window.ethers) return;
    const contract = new window.ethers.Contract(address, PROJECTS.verifier.abi, signer || provider);
    try {
      // CASE INSENSITIVE: Convert to lowercase
      const s = sid.toLowerCase();
      const c = course.toLowerCase();
      
      const genHash = await contract.generateHash(s, c);
      setHash(genHash);

      if(mode === 'verify') {
        const valid = await contract.verifyCertificate(genHash);
        setRes(valid);
      } else {
        if(!signer) return alert("Connect Wallet");
        await (await contract.issueCertificate(s, c)).wait();
        alert("Certificate Issued on Blockchain!");
      }
    } catch(e) { alert(e.message); }
  };

  return (
    <div className="max-w-xl mx-auto">
      <div className="flex mb-8 bg-white/5 rounded-full p-1">
        <button onClick={()=>{setMode('verify'); setRes(null); setHash("")}} className={`flex-1 py-2 rounded-full text-sm font-bold ${mode==='verify'?'bg-white text-black':'text-gray-400'}`}>Verify</button>
        <button onClick={()=>{setMode('issue'); setRes(null); setHash("")}} className={`flex-1 py-2 rounded-full text-sm font-bold ${mode==='issue'?'bg-white text-black':'text-gray-400'}`}>Issue (Admin)</button>
      </div>
      <div className="space-y-4">
        <input placeholder="Student ID (e.g., STU123)" value={sid} onChange={e=>setSid(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-4 text-white placeholder-gray-600 outline-none focus:border-white transition-colors" />
        <input placeholder="Course Name (e.g., Blockchain 101)" value={course} onChange={e=>setCourse(e.target.value)} className="w-full bg-transparent border-b border-white/20 py-4 text-white placeholder-gray-600 outline-none focus:border-white transition-colors" />
        <button onClick={run} className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors mt-8">
          {mode === 'verify' ? 'VERIFY CREDENTIALS' : 'ISSUE CERTIFICATE'}
        </button>
        
        {hash && (
          <div className="mt-4 p-4 bg-black/40 rounded-lg break-all">
            <p className="text-xs text-gray-500 uppercase mb-1">Generated Hash</p>
            <p className="font-mono text-xs text-orange-400">{hash}</p>
          </div>
        )}

        {res !== null && mode === 'verify' && (
          <div className={`mt-4 p-4 text-center font-bold rounded-lg border ${res ? 'border-green-500/50 bg-green-500/10 text-green-400' : 'border-red-500/50 bg-red-500/10 text-red-400'}`}>
            {res ? "VALID: CERTIFICATE EXISTS ON CHAIN" : "INVALID: NO RECORD FOUND"}
          </div>
        )}
      </div>
    </div>
  );
};

const EduTrustInterface = ({ provider, signer, address }) => {
  const [view, setView] = useState('mint'); // 'mint' or 'verify'
  const [to, setTo] = useState("");
  const [uri, setUri] = useState("");
  const [checkId, setCheckId] = useState("");
  const [ownerRes, setOwnerRes] = useState("");

  const mint = async () => {
    if(!signer) return alert("Connect Wallet");
    const contract = new window.ethers.Contract(address, PROJECTS.edutrust.abi, signer);
    try { await (await contract.issueCertificate(to, uri)).wait(); alert("Minted!"); } catch(e) { alert(e.message); }
  };

  const checkOwner = async () => {
    const contract = new window.ethers.Contract(address, PROJECTS.edutrust.abi, provider);
    try {
      const owner = await contract.ownerOf(checkId);
      setOwnerRes(owner);
    } catch(e) { setOwnerRes("Token not found or invalid"); }
  };

  return (
    <div className="max-w-xl mx-auto text-center">
      <div className="flex mb-8 bg-white/5 rounded-full p-1">
        <button onClick={()=>setView('mint')} className={`flex-1 py-2 rounded-full text-sm font-bold ${view==='mint'?'bg-purple-600 text-white':'text-gray-400'}`}>Mint Diploma</button>
        <button onClick={()=>setView('verify')} className={`flex-1 py-2 rounded-full text-sm font-bold ${view==='verify'?'bg-purple-600 text-white':'text-gray-400'}`}>Verifier</button>
      </div>

      {view === 'mint' ? (
        <div className="space-y-4">
          <input placeholder="Student Wallet Address (0x...)" value={to} onChange={e=>setTo(e.target.value)} className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white outline-none focus:border-purple-500" />
          <input placeholder="Metadata URI (ipfs://...)" value={uri} onChange={e=>setUri(e.target.value)} className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white outline-none focus:border-purple-500" />
          <button onClick={mint} className="w-full py-4 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl transition-colors">Mint NFT</button>
        </div>
      ) : (
        <div className="space-y-4">
          <input placeholder="Token ID (e.g. 1)" value={checkId} onChange={e=>setCheckId(e.target.value)} className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white outline-none focus:border-purple-500" />
          <button onClick={checkOwner} className="w-full py-4 bg-white text-purple-900 font-bold rounded-xl transition-colors">Check Owner</button>
          {ownerRes && (
            <div className="p-4 bg-purple-900/20 rounded-xl border border-purple-500/20">
              <p className="text-xs text-purple-400 uppercase">Owner Address</p>
              <p className="font-mono text-sm break-all">{ownerRes}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const RentalInterface = ({ provider, signer, address }) => {
  const [info, setInfo] = useState({ isRented: false, rent: '0', deposit: '0', tenant: '0x0', landlord: '0x0' });
  
  useEffect(() => {
    const load = async () => {
      if(!provider || !window.ethers) return;
      const contract = new window.ethers.Contract(address, PROJECTS.rental.abi, provider);
      try {
        const isRented = await contract.propertyRented();
        // Values in Contract are Wei. We display in Wei as requested.
        const rent = (await contract.rentAmount()).toString();
        const deposit = (await contract.securityDeposit()).toString();
        const tenant = await contract.tenant();
        const landlord = await contract.landlord(); // Need ABI update if this doesn't exist, inferred from request
        setInfo({ isRented, rent, deposit, tenant, landlord });
      } catch(e) {}
    };
    if(provider) load();
  }, [provider]);

  const interact = async (method) => {
    if(!signer) return alert("Connect Wallet");
    const contract = new window.ethers.Contract(address, PROJECTS.rental.abi, signer);
    try {
      if(method === 'rent') {
        const total = window.ethers.BigNumber.from(info.rent).add(window.ethers.BigNumber.from(info.deposit));
        await (await contract.rentProperty({ value: total })).wait();
      }
      if(method === 'pay') {
        await (await contract.payRent({ value: info.rent })).wait();
      }
      if(method === 'end') {
        await (await contract.endLeaseAndReturnDeposit()).wait();
      }
      alert("Success!");
    } catch(e) { alert(e.message); }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="bg-white/5 border border-white/10 rounded-3xl p-8 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">Smart Rental Agreement</h2>
          <p className="text-orange-400 text-sm">Escrow in Wei Units</p>
        </div>
        <div className={`px-4 py-1 rounded-full text-xs font-bold uppercase ${info.isRented ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
          {info.isRented ? "Leased" : "Vacant"}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 bg-black/40 rounded-xl border border-white/5">
          <p className="text-gray-500 text-xs uppercase">Rent (Wei)</p>
          <p className="text-xl font-mono text-white break-all">{info.rent}</p>
        </div>
        <div className="p-4 bg-black/40 rounded-xl border border-white/5">
          <p className="text-gray-500 text-xs uppercase">Deposit (Wei)</p>
          <p className="text-xl font-mono text-white break-all">{info.deposit}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Tenant Panel */}
        <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5">
          <h3 className="text-white font-bold mb-4 flex items-center gap-2"><User className="w-4 h-4"/> Tenant Actions</h3>
          <div className="space-y-3">
            <button onClick={()=>interact('rent')} disabled={info.isRented} className="w-full py-3 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl disabled:opacity-50 text-sm">
              Start Lease (Pay Deposit + Rent)
            </button>
            <button onClick={()=>interact('pay')} disabled={!info.isRented} className="w-full py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl disabled:opacity-50 text-sm">
              Pay Monthly Rent
            </button>
          </div>
        </div>

        {/* Landlord Panel */}
        <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5">
          <h3 className="text-white font-bold mb-4 flex items-center gap-2"><Key className="w-4 h-4"/> Landlord Actions</h3>
          <div className="space-y-3">
            <button onClick={()=>interact('end')} disabled={!info.isRented} className="w-full py-3 border border-red-500/50 text-red-400 font-bold rounded-xl hover:bg-red-500/10 disabled:opacity-50 text-sm">
              End Lease & Refund Deposit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const VaultInterface = ({ provider, signer, address }) => {
  const [view, setView] = useState('submit');
  const [name, setName] = useState("");
  const [file, setFile] = useState(null);
  
  // Verification State
  const [checkAddr, setCheckAddr] = useState("");
  const [verifyRes, setVerifyRes] = useState(null);

  const submit = async () => {
    if(!signer) return alert("Connect Wallet");
    const contract = new window.ethers.Contract(address, PROJECTS.vault.abi, signer);
    try {
      const fakeCid = "Qm" + Math.random().toString(36).substring(7);
      await (await contract.submitAssignment(name, fakeCid)).wait();
      alert(`Stamped! CID: ${fakeCid}`);
    } catch(e) { alert(e.message); }
  };

  const verifyStudent = async () => {
    if(!provider) return;
    const contract = new window.ethers.Contract(address, PROJECTS.vault.abi, provider);
    try {
      const data = await contract.getAssignment(checkAddr);
      // FIXED SWAP: name=data[0], cid=data[1] based on ABI order
      setVerifyRes({ name: data[0], cid: data[1], time: new Date(data[2] * 1000).toLocaleString() });
    } catch(e) { alert("No assignment found for this address"); }
  };

  return (
    <div className="max-w-xl mx-auto">
      <div className="flex mb-8 bg-white/5 rounded-full p-1">
        <button onClick={()=>setView('submit')} className={`flex-1 py-2 rounded-full text-sm font-bold ${view==='submit'?'bg-white text-black':'text-gray-400'}`}>Student Submit</button>
        <button onClick={()=>setView('verify')} className={`flex-1 py-2 rounded-full text-sm font-bold ${view==='verify'?'bg-white text-black':'text-gray-400'}`}>Teacher Verify</button>
      </div>

      {view === 'submit' ? (
        <div className="text-center">
          <div className="w-20 h-20 bg-gray-800 rounded-full mx-auto flex items-center justify-center mb-6">
            <FileLock className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Immutable Storage</h2>
          <div className="space-y-4 text-left">
            <input placeholder="Student Name" value={name} onChange={e=>setName(e.target.value)} className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white outline-none" />
            <div className="relative border-2 border-dashed border-white/20 rounded-xl p-8 text-center hover:border-white/40 transition-colors">
              <input type="file" onChange={e=>setFile(e.target.files[0])} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
              <p className="text-sm text-gray-400">{file ? file.name : "Drag & Drop PDF here"}</p>
            </div>
          </div>
          <button onClick={submit} className="w-full mt-6 py-4 bg-white text-black font-bold rounded-xl hover:bg-gray-200">Time-Stamp on Chain</button>
        </div>
      ) : (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-white mb-4">Verify Submission</h3>
          <input placeholder="Student Wallet Address (0x...)" value={checkAddr} onChange={e=>setCheckAddr(e.target.value)} className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white outline-none" />
          <button onClick={verifyStudent} className="w-full py-4 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl">Check Blockchain</button>
          
          {verifyRes && (
            <div className="mt-6 p-6 bg-red-900/20 border border-red-500/20 rounded-xl space-y-2">
              <p className="text-xs text-red-400 uppercase">Student Name</p>
              <p className="text-lg font-bold text-white">{verifyRes.name}</p>
              <p className="text-xs text-red-400 uppercase">Timestamp</p>
              <p className="text-sm text-gray-300">{verifyRes.time}</p>
              <p className="text-xs text-red-400 uppercase">IPFS CID</p>
              <a href={`https://gateway.pinata.cloud/ipfs/${verifyRes.cid}`} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-400 underline break-all flex items-center gap-1">
                {verifyRes.cid} <ExternalLink className="w-3 h-3"/>
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const ConfCertModule = ({ provider, signer, address }) => {
  const [view, setView] = useState('issue');
  const [form, setForm] = useState({ name: '', cid: '' });
  const [searchId, setSearchId] = useState('');
  const [res, setRes] = useState(null);

  const run = async (action) => {
    const contract = new window.ethers.Contract(address, PROJECTS.confcert.abi, signer || provider);
    try {
      if(action === 'issue') {
        if(!signer) return alert("Connect Wallet");
        await (await contract.issueConfCert(form.name, form.cid)).wait();
        alert("Issued!");
      } else {
        const data = await contract.getCertificate(searchId);
        setRes(data);
      }
    } catch(e) { alert(e.message); }
  };

  return (
    <div className="max-w-xl mx-auto">
      <div className="flex mb-8 bg-white/5 rounded-full p-1">
        <button onClick={()=>setView('issue')} className={`flex-1 py-2 rounded-full text-sm font-bold ${view==='issue'?'bg-white text-black':'text-gray-400'}`}>Issue</button>
        <button onClick={()=>setView('verify')} className={`flex-1 py-2 rounded-full text-sm font-bold ${view==='verify'?'bg-white text-black':'text-gray-400'}`}>Verify</button>
      </div>
      <div className="space-y-4">
        {view === 'issue' ? (
          <>
            <input placeholder="Attendee Name" value={form.name} onChange={e=>setForm({...form, name: e.target.value})} className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white outline-none" />
            <input placeholder="IPFS CID" value={form.cid} onChange={e=>setForm({...form, cid: e.target.value})} className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white outline-none" />
            <button onClick={()=>run('issue')} className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl">Issue Certificate</button>
          </>
        ) : (
          <>
            <div className="flex gap-2">
              <input placeholder="Serial ID (e.g. 1001)" value={searchId} onChange={e=>setSearchId(e.target.value)} className="flex-1 bg-white/5 border border-white/10 p-4 rounded-xl text-white outline-none" />
              <button onClick={()=>run('verify')} className="bg-indigo-600 px-8 rounded-xl font-bold">Search</button>
            </div>
            {res && (
              <div className="mt-4 p-6 bg-indigo-900/20 border border-indigo-500/20 rounded-xl">
                <p className="text-xs uppercase text-indigo-400 font-bold">Attendee</p>
                <p className="text-xl font-bold mb-4">{res[0]}</p>
                <p className="text-xs uppercase text-indigo-400 font-bold">Certificate File</p>
                <a href={`https://gateway.pinata.cloud/ipfs/${res[1]}`} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-400 underline break-all flex items-center gap-1">
                  View Certificate <ExternalLink className="w-3 h-3"/>
                </a>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

// --- APP LAYOUT ---

export default function App() {
  const [wallet, setWallet] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [libLoaded, setLibLoaded] = useState(false);
  const [infoModal, setInfoModal] = useState(null);

  useEffect(() => {
    const init = async () => {
      const setup = () => {
        try {
          if (window.ethers) {
            const p = new window.ethers.providers.StaticJsonRpcProvider(RPC_URL, { name: 'sepolia', chainId: 11155111 });
            setProvider(p);
            setLibLoaded(true);
          }
        } catch(e) { console.error(e); }
      };

      if(!window.ethers) {
        const s = document.createElement('script');
        s.src = "https://cdnjs.cloudflare.com/ajax/libs/ethers/5.7.2/ethers.umd.min.js";
        s.onload = setup;
        document.body.appendChild(s);
      } else {
        setup();
      }
    };
    init();
  }, []);

  const connect = async () => {
    if(!window.ethereum) return alert("Install MetaMask");
    const p = new window.ethers.providers.Web3Provider(window.ethereum);
    await p.send("eth_requestAccounts", []);
    const s = p.getSigner();
    setSigner(s);
    setWallet(await s.getAddress());
    setProvider(p);
  };

  if (!libLoaded) return (
    <div className="min-h-screen bg-black flex items-center justify-center text-white">
      <div className="flex flex-col items-center">
        <Loader2 className="w-10 h-10 animate-spin text-white mb-4" />
        <p className="text-sm font-mono tracking-widest text-gray-500">INITIALIZING UNIVERSE...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-red-500 selection:text-white">
      <Nav wallet={wallet} connect={connect} setInfoModal={setInfoModal} />
      
      {infoModal && <InfoModal type={infoModal} onClose={() => setInfoModal(null)} />}

      {!activeId ? (
        <>
          <Hero onExplore={() => document.getElementById('projects').scrollIntoView({ behavior: 'smooth' })} />
          <ProjectGrid selectProject={setActiveId} />
          
          <div className="bg-[#0B0C15] border-t border-white/5 py-12">
            <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="p-6 border border-white/5 rounded-2xl bg-black/20">
                <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">Monthly Active Users</p>
                <h3 className="text-4xl font-mono text-white">203K+</h3>
              </div>
              <div className="p-6 border border-white/5 rounded-2xl bg-black/20">
                <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">Transactions</p>
                <h3 className="text-4xl font-mono text-white">400K+</h3>
              </div>
              <div className="p-6 border border-white/5 rounded-2xl bg-black/20">
                <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">Apps & Services</p>
                <h3 className="text-4xl font-mono text-white">502+</h3>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="pt-32 pb-20 px-6 min-h-screen relative bg-black">
          <button onClick={() => setActiveId(null)} className="absolute top-28 left-6 md:left-12 flex items-center gap-2 text-gray-500 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Universe
          </button>

          <div className="max-w-5xl mx-auto bg-[#0B0C15] border border-white/10 p-8 md:p-16 rounded-[2rem] shadow-2xl relative overflow-hidden">
            <div className={`absolute top-0 right-0 w-96 h-96 bg-gradient-to-br ${PROJECTS[activeId].color} opacity-10 blur-[100px] pointer-events-none`}></div>
            
            <div className="relative z-10">
              {activeId === 'voting' && <VotingInterface provider={provider} signer={signer} address={PROJECTS.voting.address} />}
              {activeId === 'charity' && <CharityInterface provider={provider} signer={signer} address={PROJECTS.charity.address} />}
              {activeId === 'verifier' && <VerifierInterface provider={provider} signer={signer} address={PROJECTS.verifier.address} />}
              {activeId === 'edutrust' && <EduTrustInterface provider={provider} signer={signer} address={PROJECTS.edutrust.address} />}
              {activeId === 'rental' && <RentalInterface provider={provider} signer={signer} address={PROJECTS.rental.address} />}
              {activeId === 'vault' && <VaultInterface provider={provider} signer={signer} address={PROJECTS.vault.address} />}
              {activeId === 'confcert' && <ConfCertModule provider={provider} signer={signer} address={PROJECTS.confcert.address} />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}