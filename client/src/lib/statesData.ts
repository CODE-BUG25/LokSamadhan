export type StateRegion = "North" | "South" | "East" | "West" | "Central" | "Northeast";

export type IndianState = {
  id: string;
  name: string;
  capital: string;
  region: StateRegion;
  districts: string[];
};

// India's 28 states (post-2019 reorganization; J&K, Ladakh, and other UTs are
// administered separately and intentionally excluded here) with 4-6
// representative major districts each — the largest population/administrative
// centers, not an exhaustive list.
export const INDIAN_STATES: IndianState[] = [
  { id: "ap", name: "Andhra Pradesh", capital: "Amaravati", region: "South", districts: ["Visakhapatnam", "Vijayawada", "Guntur", "Tirupati", "Kurnool"] },
  { id: "ar", name: "Arunachal Pradesh", capital: "Itanagar", region: "Northeast", districts: ["Papum Pare", "West Kameng", "East Siang", "Lower Subansiri", "Tawang"] },
  { id: "as", name: "Assam", capital: "Dispur", region: "Northeast", districts: ["Kamrup Metropolitan", "Dibrugarh", "Jorhat", "Cachar", "Nagaon"] },
  { id: "br", name: "Bihar", capital: "Patna", region: "East", districts: ["Patna", "Gaya", "Muzaffarpur", "Bhagalpur", "Darbhanga"] },
  { id: "cg", name: "Chhattisgarh", capital: "Raipur", region: "Central", districts: ["Raipur", "Bilaspur", "Durg", "Korba", "Bastar"] },
  { id: "ga", name: "Goa", capital: "Panaji", region: "West", districts: ["North Goa", "South Goa"] },
  { id: "gj", name: "Gujarat", capital: "Gandhinagar", region: "West", districts: ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar"] },
  { id: "hr", name: "Haryana", capital: "Chandigarh", region: "North", districts: ["Gurugram", "Faridabad", "Panipat", "Hisar", "Karnal"] },
  { id: "hp", name: "Himachal Pradesh", capital: "Shimla", region: "North", districts: ["Shimla", "Kangra", "Mandi", "Solan", "Kullu"] },
  { id: "jh", name: "Jharkhand", capital: "Ranchi", region: "East", districts: ["Ranchi", "Dhanbad", "East Singhbhum", "Bokaro", "Hazaribagh"] },
  { id: "ka", name: "Karnataka", capital: "Bengaluru", region: "South", districts: ["Bengaluru Urban", "Mysuru", "Dakshina Kannada", "Belagavi", "Hubballi-Dharwad"] },
  { id: "kl", name: "Kerala", capital: "Thiruvananthapuram", region: "South", districts: ["Thiruvananthapuram", "Ernakulam", "Kozhikode", "Thrissur", "Kollam"] },
  { id: "mp", name: "Madhya Pradesh", capital: "Bhopal", region: "Central", districts: ["Indore", "Bhopal", "Jabalpur", "Gwalior", "Ujjain"] },
  { id: "mh", name: "Maharashtra", capital: "Mumbai", region: "West", districts: ["Mumbai City", "Pune", "Nagpur", "Nashik", "Thane"] },
  { id: "mn", name: "Manipur", capital: "Imphal", region: "Northeast", districts: ["Imphal West", "Imphal East", "Thoubal", "Bishnupur", "Churachandpur"] },
  { id: "ml", name: "Meghalaya", capital: "Shillong", region: "Northeast", districts: ["East Khasi Hills", "West Garo Hills", "Ri Bhoi", "West Khasi Hills", "Jaintia Hills"] },
  { id: "mz", name: "Mizoram", capital: "Aizawl", region: "Northeast", districts: ["Aizawl", "Lunglei", "Champhai", "Kolasib", "Serchhip"] },
  { id: "nl", name: "Nagaland", capital: "Kohima", region: "Northeast", districts: ["Kohima", "Dimapur", "Mokokchung", "Tuensang", "Wokha"] },
  { id: "od", name: "Odisha", capital: "Bhubaneswar", region: "East", districts: ["Khordha", "Cuttack", "Ganjam", "Sundargarh", "Puri"] },
  { id: "pb", name: "Punjab", capital: "Chandigarh", region: "North", districts: ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda"] },
  { id: "rj", name: "Rajasthan", capital: "Jaipur", region: "North", districts: ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Bikaner"] },
  { id: "sk", name: "Sikkim", capital: "Gangtok", region: "Northeast", districts: ["East Sikkim", "West Sikkim", "South Sikkim", "North Sikkim"] },
  { id: "tn", name: "Tamil Nadu", capital: "Chennai", region: "South", districts: ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem"] },
  { id: "ts", name: "Telangana", capital: "Hyderabad", region: "South", districts: ["Hyderabad", "Rangareddy", "Warangal", "Nizamabad", "Karimnagar"] },
  { id: "tr", name: "Tripura", capital: "Agartala", region: "Northeast", districts: ["West Tripura", "Gomati", "Sepahijala", "North Tripura", "Dhalai"] },
  { id: "up", name: "Uttar Pradesh", capital: "Lucknow", region: "North", districts: ["Lucknow", "Kanpur Nagar", "Ghaziabad", "Varanasi", "Agra"] },
  { id: "uk", name: "Uttarakhand", capital: "Dehradun", region: "North", districts: ["Dehradun", "Haridwar", "Nainital", "Udham Singh Nagar", "Almora"] },
  { id: "wb", name: "West Bengal", capital: "Kolkata", region: "East", districts: ["Kolkata", "Howrah", "North 24 Parganas", "Darjeeling", "Paschim Medinipur"] },
];

export const REGIONS: StateRegion[] = ["North", "South", "East", "West", "Central", "Northeast"];
