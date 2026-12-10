import { MapId, SecretNote } from '../types/game';
import { LABYRINTH_128_NOTES } from './maze128';
import { METRO_CITY_300_NOTES } from './city300';

export const SECRET_NOTES: SecretNote[] = [
  // TUTORIAL
  {
    id: 'note_tut_1',
    mapId: 'tutorial',
    title: 'Smuggler’s Chalk Mark',
    author: 'Veteran Lou',
    category: 'blueprint',
    content:
      'Every red-brown patch of soft dirt can be dug out in 3 swings with a Spoon, Shovel, or Pickaxe. Once breached to 3/3, the wall turns into an open tunnel!',
    hint: 'Use F / Space next to the dirt block at (17, 9) three times.',
  },
  {
    id: 'note_tut_2',
    mapId: 'tutorial',
    title: 'Rumor of the Bone Wing',
    author: 'Unknown Inmate #042',
    category: 'secret',
    content:
      'They say beneath the lowest detention block lies SANCELL—a fortress carved from fossil ribs where a grinning skeleton in a blue hoodie judges escapees.',
    hint: 'Select SANCELL from the Main Menu to challenge the Secret Bone Dungeon.',
  },

  // CENTER PERKS 2.0
  {
    id: 'note_prison_1',
    mapId: 'prison',
    title: 'SW Gym Tunnel Blueprint',
    author: 'Digging Danny',
    category: 'blueprint',
    content:
      'Below the Weight Bench in the South-West Gym, the outer brick wall rests on soft soil at (6, 20). Craft a Shovel from Timber, Sheet Metal, and Tape to dig under it!',
    hint: 'Dig the dirt tile at (6, 20) 3 times to escape without ever touching Warden Steele.',
  },
  {
    id: 'note_prison_2',
    mapId: 'prison',
    title: 'North Fence Weak Link',
    author: 'Shady Steve',
    category: 'blueprint',
    content:
      'The chain-link fence along the North perimeter (Row 1) has zero electrified coils. Two Metal Files and Duct Tape make Wire Cutters—snip right through!',
    hint: 'Use Wire Cutters on any North chain-link fence and run to the North Escape Pad.',
  },
  {
    id: 'note_prison_3',
    mapId: 'prison',
    title: 'Warden’s Safe Memo',
    author: 'Warden Steele',
    category: 'lore',
    content:
      'Guard Uniforms stored in the South-East HQ prevent officers from tackling you on sight unless Lockdown hits 85% Heat. Keep the spare Red Keycard locked in the safe.',
    hint: 'Steal or craft a Lockpick for Cyan doors, or KO Officer Briggs for his Cyan Key.',
  },

  // COUGAR CREEK EXPRESS
  {
    id: 'note_train_1',
    mapId: 'train',
    title: 'Cargo Car Roof Vent',
    author: 'Dusty Dan',
    category: 'blueprint',
    content:
      'Don’t want to fight Chief Marshal Boone? Look in the Dining/Sleeper car for a bolted floor Vent—pry it with your Crowbar to slip straight to the Locomotive roof!',
    hint: 'Find the Air Vent inside Car 3 or Car 4 and press E with a Crowbar to bypass Marshal Boone.',
  },
  {
    id: 'note_train_2',
    mapId: 'train',
    title: 'Coupler Pin Diagram',
    author: 'Rail Mechanic',
    category: 'lore',
    content:
      'Caboose locks are Yellow, Freight is Cyan, Dining is Green, and the Locomotive is Red. Every car conductor carries the next car’s key if you run short.',
    hint: 'KO & loot guards with E to grab their colored car keys + $20.',
  },

  // H.M.S. ORCA
  {
    id: 'note_boat_1',
    mapId: 'boat',
    title: 'Lower Bilge Scuba Hatch',
    author: 'Salty Sam',
    category: 'blueprint',
    content:
      'Captain Barnaby guards the main Lifeboat on the bridge, but there is an emergency Raft Vent in the Galley! Pry it open with a Crowbar to reach the stern raft.',
    hint: 'Check the Galley/Crew floor vent with a Crowbar for a stealthy second escape route.',
  },
  {
    id: 'note_boat_2',
    mapId: 'boat',
    title: 'Sea Captain’s Logbook',
    author: 'Captain Barnaby',
    category: 'lore',
    content:
      'Cargo transfer from H.M.S. Orca continues to Deep-Sea Submarine K-19 Abyss. Inmates caught near the bridge without a Guard Uniform will be engaged immediately.',
    hint: 'Wear the Guard Uniform from the Crew Locker to reduce Heat buildup.',
  },

  // IRONCLAD CONVOY BUS
  {
    id: 'note_bus_1',
    mapId: 'bus',
    title: 'Roof Escape Hatch Note',
    author: 'Nitro Nate',
    category: 'blueprint',
    content:
      'Armored buses always hide an emergency pry-hatch above the mid-cabin seats. Use a Crowbar on the cabin Vent to drop right outside the Driver Cab!',
    hint: 'Use the Cabin Vent with a Crowbar to skip past Sergeant Gear.',
  },
  {
    id: 'note_bus_2',
    mapId: 'bus',
    title: 'Convoy Route Orders',
    author: 'Sergeant Gear',
    category: 'lore',
    content:
      'Highway Convoy 77 is bound for Caldera Labs. If prisoners breach the rear cage, keep the Red Keycard secured in the Guard Armory locker.',
    hint: 'Check Seat Compartment for your Yellow Key and Crowbar crafting parts.',
  },

  // AIRSHIP (H.M.S. ZEPHYR)
  {
    id: 'note_airship_1',
    mapId: 'airship',
    title: 'Gondola Parachute Stash',
    author: 'Skyjack Sam',
    category: 'blueprint',
    content:
      'Two ways off this flying fortress: seize the Red Keycard for the Cockpit Parachute, OR cut the South Gondola Fence with Wire Cutters and jump over the clouds!',
    hint: 'Cut the South Sky-Rail Fence (`wall_fence`) with Wire Cutters for a Wing-Glider bail!',
  },
  {
    id: 'note_airship_2',
    mapId: 'airship',
    title: 'Propeller Turbine Maintenance',
    author: 'Chief Engineer Vance',
    category: 'blueprint',
    content:
      'The Engine Room Vent connects straight to the Cargo Deck. Keep a Crowbar handy and watch out for Sky Wardens patrolling the velvet lounge.',
    hint: 'Use a Crowbar on the Cargo Air Vent to flank past Cyan doors.',
  },

  // SUBMARINE (K-19 ABYSS)
  {
    id: 'note_sub_1',
    mapId: 'submarine',
    title: 'Torpedo Tube Breach Plan',
    author: 'Diver Deckard',
    category: 'blueprint',
    content:
      'Torpedo Tube #4 in the South Reactor Bay isn’t welded shut—only a bolted Vent separates it from the Ocean Escape Pod airlock!',
    hint: 'Pry the Reactor Vent with a Crowbar to reach the Emergency Escape Pod.',
  },
  {
    id: 'note_sub_2',
    mapId: 'submarine',
    title: 'Sonar Ping Transcript',
    author: 'Sub Commander Krov',
    category: 'lore',
    content:
      'We passed a submerged rift echoing with cyan energy at 4,000 meters. Instruments read impossible calcium signatures—could it connect to SANCELL?',
    hint: 'Look for Red Keycard inside the Bridge Sonar Safe or KO Commander Krov.',
  },

  // SPACE STATION (ORBITAL-9)
  {
    id: 'note_space_1',
    mapId: 'space',
    title: 'Asteroid Breach Coordinates',
    author: 'Astro-Con Vega',
    category: 'blueprint',
    content:
      'The West Hydroponics wall borders raw asteroid regolith. Crack the weak bulkhead with a Pickaxe or Shovel (3 hits) to reach the external EVA Escape Pod!',
    hint: 'Dig through the Weak Wall (`wall_weak`) in West Hydroponics to reach the EVA Escape Pod.',
  },
  {
    id: 'note_space_2',
    mapId: 'space',
    title: 'Orbital-9 AI Override',
    author: 'Dr. Nova',
    category: 'lore',
    content:
      'High-Intellect engineers can craft a Sturdy Lockpick (Metal File + Duct Tape) at any time to bypass Yellow and Cyan airlock doors silently.',
    hint: 'Craft a Lockpick (C) to open Yellow/Cyan doors without fighting Space Troopers.',
  },

  // PYRAMID (PHARAOH'S VAULT)
  {
    id: 'note_pyramid_1',
    mapId: 'pyramid',
    title: 'Buried Sarcophagus Passage',
    author: 'Tomb Raider Tariq',
    category: 'blueprint',
    content:
      'Beneath the North-West Treasure Chamber, loose desert sand fills an ancient thief’s tunnel at the edge wall. Dig 3 times to break into the Moonlit Oasis!',
    hint: 'Find the soft sand/dirt wall on the West Tomb border and dig 3 times.',
  },
  {
    id: 'note_pyramid_2',
    mapId: 'pyramid',
    title: 'Scarab Guard Orders',
    author: 'High Priest Seti',
    category: 'lore',
    content:
      'Only the Red Sun Ankh unlocks the Southern Chariot Gate. Keep the Gold Vaults patrolled day and night.',
    hint: 'Search the Sarcophagus Chests for ancient relics, keys, and coins.',
  },

  // VOLCANO (CALDERA LABS)
  {
    id: 'note_volcano_1',
    mapId: 'volcano',
    title: 'Magma Cooling Duct',
    author: 'Pyro Pete',
    category: 'blueprint',
    content:
      'There is a thermal Vent hidden in the East Cooling Chamber. Crowbar it open to bypass the Obsidian Security Door and reach the Emergency Thermal Raft!',
    hint: 'Use a Crowbar on the Cooling Duct Vent to skip the Red Security Door.',
  },
  {
    id: 'note_volcano_2',
    mapId: 'volcano',
    title: 'Obsidian Core Telemetry',
    author: 'Dr. Cinder',
    category: 'lore',
    content:
      'Warning: Stepping off the metal catwalks into molten magma is fatal! Keep Medkits stocked and bribe Hazard Guards ($20) when Heat spikes.',
    hint: 'Use $20 bribes (press E near an active guard) to instantly drop Heat by 25%!',
  },

  // SNOW (FROSTBITE GULAG)
  {
    id: 'note_snow_1',
    mapId: 'snow',
    title: 'Frozen Pine Perimeter Map',
    author: 'Frosty Finn',
    category: 'blueprint',
    content:
      'Three ways to leave Frostbite Gulag: hijack the Snowmobile through the Red Gate, snip the East Wire Fence, or dig under the South Ice Wall!',
    hint: 'Cut the East Perimeter Fence with Wire Cutters OR dig the South Snow Wall.',
  },
  {
    id: 'note_snow_2',
    mapId: 'snow',
    title: 'Blizzard Patrol Schedule',
    author: 'Kommandant Frost',
    category: 'lore',
    content:
      'During Workshop and Exercise hours, the South Yard is lightly watched. Inmates who work Metal Shop shifts earn fast coins to buy Lockpicks and Cutters.',
    hint: 'Talk to Yuri in the Yard for Coin Tasks and black-market tools.',
  },

  // SANCELL (SECRET)
  {
    id: 'note_sancell_1',
    mapId: 'sancell',
    title: 'Grillby’s Ketchup Secret',
    author: 'Grillby Spirit',
    category: 'secret',
    content:
      'In Soul Dodge Battles, BLUE bones only hurt if you MOVE, and ORANGE bones only hurt if you STAND STILL! And remember: ACT + MERCY can spare even Warden Sans!',
    hint: 'Use ACT puns in battle to raise Mercy to 100%, or strike center bar for critical hits!',
  },
  {
    id: 'note_sancell_2',
    mapId: 'sancell',
    title: 'Warden Sans’s Sticky Note',
    author: 'sans',
    category: 'secret',
    content:
      'hey pal. if you don’t feel like dodging gaster blasters all day, there’s a cracked dirt patch at the south bone wall (18, 16). spoon works. or just fight me. your call.',
    hint: 'Dig the dirt block at (18, 16) three times to sneak out behind the Bone Sanctum!',
  },

  // HAUNTED ASYLUM (RAVENCREST MANOR)
  {
    id: 'note_haunted_1',
    mapId: 'haunted',
    title: 'Crypt Gravedigger’s Log',
    author: 'Elias Shade',
    category: 'blueprint',
    content:
      'Beneath the South-West Boiler Hall at (3, 17), the gothic stone sits over soft graveyard soil. Three swings with a Shovel or Spoon opens the secret Crypt Escape!',
    hint: 'Dig the dirt tile at (3, 17) three times to slip into the Moonlit Graveyard.',
  },
  {
    id: 'note_haunted_2',
    mapId: 'haunted',
    title: 'Attic Library Secret',
    author: 'Dr. Blackwood',
    category: 'lore',
    content:
      'Inmates who study at the Library Bookshelf (+6 INT) quickly learn to craft Ninja Smoke Bombs from Soap and Black Powder—perfect for slipping past Asylum Orderlies.',
    hint: 'Use the Chapel Vent at (10, 9) with a Crowbar to reach the South Wing.',
  },

  // NEON CYBER-VAULT (NEO-TOKYO GRID 88)
  {
    id: 'note_cyber_1',
    mapId: 'cyber',
    title: 'Server Wall Exploit',
    author: 'Zero-Cool Kai',
    category: 'blueprint',
    content:
      'The West Server Bulkhead at (1, 8) is unshielded foam-alloy! Smash it 3 times with a Pickaxe, Grapple, or Shovel to reach the Hover-Pod outside.',
    hint: 'Break the Weak Wall at (1, 8) OR craft an EMP Disruptor to blackout every camera!',
  },
  {
    id: 'note_cyber_2',
    mapId: 'cyber',
    title: 'SysAdmin Override Key',
    author: 'Warden Kurosawa',
    category: 'lore',
    content:
      'Security Cameras sweep every corridor in Grid 88. Hack the glowing Security Console with E to purge 30% Heat, or craft an EMP Disruptor (Battery + Wire Coil + Tape).',
    hint: 'North Hoverbike Wire Fence (18, 1) can be cut cleanly with Wire Cutters.',
  },

  // JUNGLE STOCKADE (CANOPY FORTRESS)
  {
    id: 'note_jungle_1',
    mapId: 'jungle',
    title: 'Zipline Vine Weakness',
    author: 'Tarzan Tom',
    category: 'blueprint',
    content:
      'Along the South-West stockade at (8, 16), the bamboo turns into plain jungle wire mesh. Snip it with Wire Cutters and ride the Canopy Zipline!',
    hint: 'Use Wire Cutters on the South Fence at (8, 16) for a fast Zipline escape.',
  },
  {
    id: 'note_jungle_2',
    mapId: 'jungle',
    title: 'Guardhouse Floor Vent',
    author: 'Ranger Cruz',
    category: 'lore',
    content:
      'Our Guardhouse Locker Vent drops straight onto the South Pier approach. Keep $25 handy if you want to hire an inmate to distract the bamboo patrols!',
    hint: 'Press E near any fellow inmate for $25 to trigger a guard distraction.',
  },

  // ROYALE CASINO (BELLAGIO VAULT)
  {
    id: 'note_casino_1',
    mapId: 'casino',
    title: 'Armored Cash Tunnel',
    author: 'Ocean Danny',
    category: 'blueprint',
    content:
      'Right under the South-West Vault Wall at (3, 16), thieves dug halfway to the Armored Cash Van! Three hits with any digging tool finishes the tunnel.',
    hint: 'Dig at (3, 16) or open the VIP Lounge Vent (25, 8) with a Crowbar.',
  },
  {
    id: 'note_casino_2',
    mapId: 'casino',
    title: 'Pit Boss Vault Memo',
    author: 'Pit Boss Moretti',
    category: 'lore',
    content:
      'High-roller cameras cover the Vault Hall. Craft Tactical Armor Vests (2x Metal + 2x Tape) before picking a fight with Pit Boss Moretti for the Red Limo Keycard.',
    hint: 'Vending Machines inside the Casino sell instant Medkits and Energy Drinks for cash.',
  },

  // MIDNIGHT MUSEUM (LOUVRE DETENTION WING)
  {
    id: 'note_museum_1',
    mapId: 'museum',
    title: 'East Skylight Rappel Plan',
    author: 'Phantom Lupin',
    category: 'blueprint',
    content:
      'In the East Gallery at (34, 9), only a skylight security fence blocks the Paris rooftops! Cut through with Wire Cutters and rappel into the night.',
    hint: 'Check the East Gallery Fence at (34, 9) with Wire Cutters!',
  },
  {
    id: 'note_museum_2',
    mapId: 'museum',
    title: 'Curator’s Egypt Dig',
    author: 'Curator Monet',
    category: 'lore',
    content:
      'Ancient sand still fills the excavation tunnel beneath the South-West Wing at (7, 15). Beware the rotating gallery cameras watching the Marble Hall.',
    hint: 'Study at Museum Bookshelves (+6 INT) to unlock high-tier EMP & Grapple crafts.',
  },

  // TITAN-7 BIO-DOME (ALIEN MOON PRISON)
  {
    id: 'note_moonbase_1',
    mapId: 'moonbase',
    title: 'Cracked Dome Panel',
    author: 'Xenobiologist Lyra',
    category: 'blueprint',
    content:
      'The West Hydroponics dome wall at (3, 8) was weakened by meteor dust. Break the Weak Wall 3 times to board the parked Alien Saucer!',
    hint: 'Smash the Weak Wall at (3, 8) OR pry the Cryo-Bay Vent (28, 3) with a Crowbar.',
  },
  {
    id: 'note_moonbase_2',
    mapId: 'moonbase',
    title: 'Alien Core Stash',
    author: 'Warden Xylar',
    category: 'secret',
    content:
      'Overclocked Tasers and Turbo Adrenaline Shots are locked in the Cryo Armory. Even Xenobiology Guards freeze up when a Ninja Smoke Bomb detonates!',
    hint: 'Craft an Overclocked Taser (Battery + Wire Coil + Metal) to drop tough guards fast.',
  },

  // TARTARUS BLOCK IX (HELL DIFFICULTY)
  {
    id: 'note_inferno_1',
    mapId: 'inferno',
    title: 'Hell-Protocol Survival Memo',
    author: 'Damned Prisoner Vex',
    category: 'lore',
    content:
      'Listen close: in Tartarus Block IX, Hellguards attack the instant Heat reaches 25%, and Guard Disguises only hold until 45%! Use Smoke Bombs, bribe inmates ($25), or hack Consoles early.',
    hint: 'Study the Grimoire Rack (+6 INT) and work Brimstone Forge shifts for fast Tactical Armor & EMPs.',
  },
  {
    id: 'note_inferno_2',
    mapId: 'inferno',
    title: 'Double-Sealed Stygian Tunnel',
    author: 'Inmate #000',
    category: 'blueprint',
    content:
      'Behind the Cyan Boiler Door at (9, 10), the outer corner hides TWO layers: smash Weak Hellstone at (4, 16) three times, then dig Magma-Clay at (3, 16) three times to reach the Stygian Ferry Skiff!',
    hint: 'You need both a Cyan Key (or Lockpick/EMP) and 6 total digging/pick hits at (4, 16) -> (3, 16).',
  },
  {
    id: 'note_inferno_3',
    mapId: 'inferno',
    title: 'Soot Chute & Razor Bastion',
    author: 'Ashen Broker Azazel',
    category: 'secret',
    content:
      'Inside Malphas’s Watchroom (beyond the Green Door at 27, 4), pry the Soot Chute Vent (31, 3) with a Crowbar to drop into the East Razor Bastion—then snip the Perimeter Fence at (33, 12) for the Abyssal Glider!',
    hint: 'Carry BOTH a Crowbar and Wire Cutters (or Grappling Hook) before sneaking past Watchroom cameras.',
  },

  // BLACKWATER SEWER PEN (FLOODED CATACOMBS)
  {
    id: 'note_sewer_1',
    mapId: 'sewer',
    title: 'Drainage Grate Schematic',
    author: 'Rat-King Eddie',
    category: 'blueprint',
    content:
      'In the West Filter Room (8, 12), there is a rusty Storm Fence at (3, 13) overlooking the outer sluice catwalk! Cut it with Wire Cutters to raft down the Storm Canal.',
    hint: 'Snip the West Fence at (3, 13) or pry the Boiler Vent (28, 3) with a Crowbar.',
  },
  {
    id: 'note_sewer_2',
    mapId: 'sewer',
    title: 'Sludge Tunnel Rumor',
    author: 'Warden Briggs',
    category: 'lore',
    content:
      'Our old brick wall under the South-West Pump Room at (6, 17) rests on soft clay! Three swings with any Shovel or Spoon opens the secret Sludge Tunnel.',
    hint: 'Bribe fellow inmates with E for custom diversions while sneaking past Sewer Riot Divers.',
  },

  // CHRONOS PARADOX VAULT (4-ERA TIME PRISON)
  {
    id: 'note_timevault_1',
    mapId: 'timevault',
    title: 'Quantum Rift Bypass',
    author: 'Dr. Paradox',
    category: 'blueprint',
    content:
      'Between the Medieval Crypt and Future Cyber Wing sits a cracked Chrono-Wall at (2, 13) AND a Temporal Vent in the Future Lab (30, 4). Smash (2, 13) 3 times to hijack the Time Delorean!',
    hint: 'Use Bookshelves (+6 INT) to craft the Master Skeleton Key or Tesla Shock-Rod.',
  },
  {
    id: 'note_timevault_2',
    mapId: 'timevault',
    title: 'Chrono-Warden Weakness',
    author: 'Epoch Thief Mara',
    category: 'secret',
    content:
      'Flashbang Canisters blind Chrono Guards AND knock Time Cameras offline at once! Craft one from Battery + Black Powder + Duct Tape before confronting Warden Chronos.',
    hint: 'Press P (or Perks button) to spend Coins on Utility Belt (+2 Slots) or Heavy Knuckles!',
  },

  // AZRAEL VOID CITADEL (NIGHTMARE)
  {
    id: 'note_abyss_1',
    mapId: 'abyss',
    title: 'Void-Skiff Breach Plan',
    author: 'Phantom Locke',
    category: 'blueprint',
    content:
      'In the South-West Void Reactor, the outer obsidian wall at (4, 16) is hairline-fractured! Break (4, 16) 3 times, then dig the void soil at (3, 16) straight to the Void Skiff.',
    hint: 'Craft a Pickaxe or Shovel first—Nightmare guards snap at 15% Heat and refuse all bribes!',
  },
  {
    id: 'note_abyss_2',
    mapId: 'abyss',
    title: 'Null Vault Chute',
    author: 'Ex-Guard Vane',
    category: 'secret',
    content:
      'A forgotten maintenance chute at (33, 3) inside the East Vault drops directly into the East Capacitor Bay at (30, 12), right beside the outer fence at (35, 12).',
    hint: 'Use a Crowbar on (33, 3) and keep Smoke Bombs handy for the two Cerberus guards below.',
  },
  {
    id: 'note_abyss_3',
    mapId: 'abyss',
    title: 'Azrael’s Regeneration',
    author: 'Warden Log IX',
    category: 'lore',
    content:
      'Null Warden Azrael regenerates 5 HP every second and carries the Red Rift Keycard. Corner him with Heavy Knuckles, Adrenaline, and a bribed Riot Squad!',
    hint: 'Bribe fellow prisoners with E in the central corridor to drag Void Stalkers out of position.',
  },

  // OMEGA ZERO BLACK-SITE (CATACLYSM)
  {
    id: 'note_oblivion_1',
    mapId: 'oblivion',
    title: 'West Triple-Seal Spec',
    author: 'Agent Zero',
    category: 'blueprint',
    content:
      'Cataclysm security triple-locked the West Escape Dock! At row 16, smash Weak Wall (4, 16), dig Trench (3, 16), AND snip Razor Fence (2, 16) to reach the stealth pod at (1, 16).',
    hint: 'Bring BOTH digging gear (Pickaxe/Shovel) AND Wire Cutters before heading West.',
  },
  {
    id: 'note_oblivion_2',
    mapId: 'oblivion',
    title: 'Overlapping Panopticon Grid',
    author: 'Cipher-9',
    category: 'secret',
    content:
      'Six optical cameras cover Omega Zero with permanent 25% Heat! Hit Security Consoles at (22, 2) and (6, 15) or craft EMP Devices to black out every lens at once.',
    hint: 'At 50% Heat, Lockdown Hunters deploy immediately—watch your Heat bar!',
  },
  {
    id: 'note_oblivion_3',
    mapId: 'oblivion',
    title: 'East Vent Relay Shortcut',
    author: 'Ghost Operative',
    category: 'blueprint',
    content:
      'Green Vault Vent (35, 3) leads straight to the East Capacitor Deck at (32, 12). Cut the East Laser Fence at (37, 12) for an immediate Star-Pod liftoff.',
    hint: 'Grab the Red Keycard or Riot Shield from the North-East Vault Locker (35, 5).',
  },

  // THE PANOPTICON OMEGA (IMPOSSIBLE?)
  {
    id: 'note_purgatory_1',
    mapId: 'purgatory',
    title: 'Surviving Zero-Cash Lockdown',
    author: 'Survivor 001',
    category: 'blueprint',
    content:
      'You start in Purgatory with $0 and a permanent 35% Heat floor! Collect all 3 Secret Notes (+$15 each), work Forge shifts, and bribe prisoners for Riots (-20% Heat) to stay out of 45% Lockdown.',
    hint: 'Press P for Silent Boots & Cam Jammer as soon as you earn Coins!',
  },
  {
    id: 'note_purgatory_2',
    mapId: 'purgatory',
    title: 'West Triple-Breach Coordinates',
    author: 'The Architect',
    category: 'blueprint',
    content:
      'Row 18 on the West Ring hides a three-layer escape: crack Weak Wall (4, 18), excavate Pit (3, 18), and cut Outer Razor Fence (2, 18) to reach the Emergency Pod at (1, 18).',
    hint: 'East Core Vent (37, 3) -> (35, 12) -> Fence (39, 12) offers an alternate bypass!',
  },
  {
    id: 'note_purgatory_3',
    mapId: 'purgatory',
    title: 'High Inquisitor Vane',
    author: 'Fallen Warden',
    category: 'lore',
    content:
      'High Inquisitor Vane regenerates +8 HP/sec and wields lethal strikes! Only a full loadout—Heavy Vest, Riot Shield, Adrenaline, Stun Taser, and a Prison Riot—can bring him down for the Red Keycard.',
    hint: 'Every Secret Note found grants +5 Intellect to unlock top-tier crafting recipes.',
  },
  {
    id: 'note_coh_1',
    mapId: 'cage_of_hell',
    title: 'Layer 1 Descent Log',
    author: 'First Explorer',
    category: 'blueprint',
    content:
      'The Cage of Hell stretches 10 minutes deep with zero guards, but the facility itself tests your intellect! Sabotage sub-grid generators to disable security arches and electric fences.',
    hint: 'Check Desks and Footlockers on Layer 1 for Sheet Metal, Wire Coils, and Contraband Pouches.',
  },
  {
    id: 'note_coh_2',
    mapId: 'cage_of_hell',
    title: 'Layer 2 Armory Vault',
    author: 'Abyssal Engineer',
    category: 'blueprint',
    content:
      'The East Armory on Layer 1 at (43, 5) holds the Yellow Key and Crowbar, while Layer 2 West Foundry at (12, 24) holds the Cyan Key and Pickaxe. Equip a Contraband Pouch to pass Security Arches cleanly!',
    hint: 'Equip Contraband Pouch or craft Multitool to bypass Security Arches safely.',
  },
  {
    id: 'note_coh_3',
    mapId: 'cage_of_hell',
    title: 'Layer 3-4 Dynamo Cipher',
    author: 'Keeper of the Vault',
    category: 'secret',
    content:
      'Each sub-grid generator (across Layers 1 through 5) dims the electric grid and powers down checkpoint detectors for 45 seconds when sabotaged. Look for Soft Dirt tunnels, Weak Walls, and Cuttable Fences as bypasses!',
    hint: 'Bring Wire Cutters, Pickaxe, and Shovel to open subterranean bypasses across deeper layers.',
  },
  {
    id: 'note_coh_4',
    mapId: 'cage_of_hell',
    title: 'Layer 5 Abyssal Dossier',
    author: 'Master Escapist',
    category: 'lore',
    content:
      'The final Surface Abyssal Gateway at (29, 92) awaits at the bottom of the colossal 60x96 descent. Claim the Bone Key in Layer 5 West Vault (12, 81) and unlock the Master Blast Door!',
    hint: 'Unlock the Bone Exit Gate at (29, 90) or loot all treasure chests to finish the ultimate escape.',
  },
  {
    id: 'note_bt_1',
    mapId: 'bullet_train',
    title: 'Hyper-Bullet Express Route',
    author: 'Conductor Dan',
    category: 'blueprint',
    content:
      'The 250 mph Bullet Train has 6 cars connected by locked doors. Sabotage the sub-dynamos in Cars 2 and 3 to disable security checks and reach the locomotive roof hatch.',
    hint: 'Collect colored keys from conductor lockers to unlock Car 2, 3, and 4 doors.',
  },
  {
    id: 'note_cs_1',
    mapId: 'cargo_ship',
    title: 'Megaship Diesel Blueprint',
    author: 'Chief Engineer',
    category: 'blueprint',
    content:
      'The Pacific Titan container ship relies on its main diesel generator. Sabotage it to power down bulkheads, then crack the Captain’s safe for stern lifeboat access.',
    hint: 'Use Crowbar and Wire Cutters on the Megaship bridge safes.',
  },
  {
    id: 'note_ac_1',
    mapId: 'armored_copter',
    title: 'Heavy Copter Rotor Relay',
    author: 'Flight Officer',
    category: 'blueprint',
    content:
      'Sky-Fortress Heavy Copter relies on twin rotor generators. Sabotage the rotor power grid and pop the rear cargo ramp for a high-altitude parachute escape.',
    hint: 'Sabotage the rotor generator at (12, 3) and unlock the rear cargo ramp at (41, 4).',
  },
  ...LABYRINTH_128_NOTES,
  {
    id: 'note_micro_1',
    mapId: 'micro_vault',
    title: 'South-West Shaft Blueprint',
    author: 'Micro-Tunnel Pete',
    category: 'blueprint',
    content:
      'Every tile counts in The Box! In the far south-west corner, dig the dirt block at (1, 8) 3 times, then snip the Chain Fence at (1, 9) with Wire Cutters for an instant perimeter breakout.',
    hint: 'Grab Duct Tape and 2 Metal Files from your Cell Desk to craft Wire Cutters, or raise INT to 45+!',
  },
  {
    id: 'note_micro_2',
    mapId: 'micro_vault',
    title: 'Armory Drop Chute',
    author: 'Warden Ironjaw',
    category: 'secret',
    content:
      'Only Cyan clearance opens the North-East Armory at (9, 2), and the Armory floor chute at (14, 1) drops straight into the Red Gate Vault! Don’t forget a Crowbar.',
    hint: 'Craft a Lockpick for Cyan doors or KO Guard Rook, then use the Armory Chute with a Crowbar.',
  },
  {
    id: 'note_truman_1',
    mapId: 'truman_town',
    title: 'Scripted Morning Broadcast',
    author: 'Crew Member #19',
    category: 'secret',
    content:
      'Wake up! Everyone in Seahaven Dome is an actor—the sky is a painted studio dome! Hop into ANY parked car with E/USE and hit NITRO BOOST (Space / BOOST button) straight east through the painted sky wall at (41, 11)!',
    hint: 'Cars spawn outside your house (12, 13), Diner (21, 8), Precinct (12, 4), and Boulevard (30, 18).',
  },
  {
    id: 'note_truman_2',
    mapId: 'truman_town',
    title: 'Gazebo Stagehand Trapdoor',
    author: 'Stagehand Sylvia',
    category: 'blueprint',
    content:
      'Looking for an on-foot exit? Grab a Crowbar from Sunburst Diner Crate (15, 3) and pry open the Central Plaza Gazebo Vent at (21, 15) to drop straight into the Backstage Exit Hall!',
    hint: 'Pry (21, 15) with Crowbar -> unlock Stage Exit Door (20, 25) with Yellow Key or Lockpick!',
  },
  {
    id: 'note_frostspire_1',
    mapId: 'frostspire',
    title: 'Chalet Generator & South Gate',
    author: 'Alpine Breaker Kai',
    category: 'blueprint',
    content:
      'The Northern Timber Atrium hides the Snow Citadel Generator at (31, 9) and Hack Console at (45, 9). Knock out Warden Stone or loot the South Steel Vaults for the Red Keycard—or smash the weak east steel wall at (45, 76)!',
    hint: 'Step into the Snow Cruiser outside the South Road and boost straight to Freedom Exit (51, 70)!',
  },
  {
    id: 'note_frostspire_2',
    mapId: 'frostspire',
    title: 'Glacier Outpost Vent Shortcut',
    author: 'Frostbite Hank',
    category: 'secret',
    content:
      'By the central snow bridge at (37, 54), check the little Snow Outpost Shed at (41, 56)—a floor vent inside drops straight into the South Chalice Chamber at (42, 74)!',
    hint: 'Bring a Crowbar or Multitool to bypass the Twin Cyan Bridge Doors.',
  },
  {
    id: 'note_nano_1',
    mapId: 'nano_cell',
    title: '99-Tile Pinbox Schematic',
    author: 'Razor’s Ghost',
    category: 'blueprint',
    content:
      'Solitary Pinbox is just 11×9 tiles—smaller than a cellblock bathroom! Take Duct Tape + Metal File from your desk, snag the 2nd File from Center Crate (5,1), craft Wire Cutters, hack Security Console (6,5), dig (1,6), and snip Fence (1,7)!',
    hint: 'Heat hits lockdown at 50%! Don’t carry contraband across the (4,2) Detector while it is powered.',
  },
  {
    id: 'note_nano_2',
    mapId: 'nano_cell',
    title: 'Cyan Closet Drop & Weak Stone',
    author: 'Inmate Zero',
    category: 'secret',
    content:
      'Guard Spike carries the Cyan Key to Armory (7,2), which hides an Armory Crate & Drop Chute (9,1 -> 9,6) straight behind the Red Vault! You can also smash the Weak Wall at (7,6)—but Warden Razor holds the Red Keycard!',
    hint: 'Grab Plated Jacket inside the Vault or Taser from Armory before fighting Warden Razor.',
  },
  ...METRO_CITY_300_NOTES,
];

export const NOTES_BY_ID: Record<string, SecretNote> = Object.fromEntries(
  SECRET_NOTES.map((n) => [n.id, n])
);

export function getNotesForMap(mapId: MapId): SecretNote[] {
  return SECRET_NOTES.filter((n) => n.mapId === mapId);
}
