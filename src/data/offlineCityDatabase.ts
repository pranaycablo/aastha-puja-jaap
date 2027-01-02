/**
 * src/data/offlineCityDatabase.ts
 * =========================================================================
 * AUTHORIZED OFFLINE BIRTHPLACE & PANCHANG CITY DATABASE
 * =========================================================================
 * - Zero paid geocoding APIs.
 * - Includes Indian states, districts, pilgrimage towns, and major international
 *   cities with latitude, longitude, IANA timezone, and standard UTC offset.
 * - Supports both English & Hindi searchable lookup.
 */

export interface OfflineCityEntry {
  id: string;
  nameEn: string;
  nameHi: string;
  stateOrRegion: string;
  country: string;
  latitude: number;
  longitude: number;
  ianaTimezone: string;
  standardOffsetHours: number;
  aliases?: string[];
}

export const OFFLINE_CITY_DATABASE: OfflineCityEntry[] = [
  { id: 'delhi', nameEn: 'New Delhi', nameHi: 'नई दिल्ली', stateOrRegion: 'Delhi', country: 'India', latitude: 28.6139, longitude: 77.2090, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5, aliases: ['delhi', 'दिल्ली', 'dilli'] },
  { id: 'varanasi', nameEn: 'Varanasi', nameHi: 'वाराणसी', stateOrRegion: 'Uttar Pradesh', country: 'India', latitude: 25.3176, longitude: 82.9739, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5, aliases: ['kashi', 'banaras', 'काशी', 'बनारस'] },
  { id: 'kolkata', nameEn: 'Kolkata', nameHi: 'कोलकाता', stateOrRegion: 'West Bengal', country: 'India', latitude: 22.5726, longitude: 88.3639, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5, aliases: ['calcutta', 'कलकत्ता'] },
  { id: 'mumbai', nameEn: 'Mumbai', nameHi: 'मुंबई', stateOrRegion: 'Maharashtra', country: 'India', latitude: 19.0760, longitude: 72.8777, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5, aliases: ['bombay', 'बम्बई'] },
  { id: 'chennai', nameEn: 'Chennai', nameHi: 'चेन्नई', stateOrRegion: 'Tamil Nadu', country: 'India', latitude: 13.0827, longitude: 80.2707, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5, aliases: ['madras', 'मद्रास'] },
  { id: 'bengaluru', nameEn: 'Bengaluru', nameHi: 'बेंगलुरु', stateOrRegion: 'Karnataka', country: 'India', latitude: 12.9716, longitude: 77.5946, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5, aliases: ['bangalore', 'बैंगलोर'] },
  { id: 'jaipur', nameEn: 'Jaipur', nameHi: 'जयपुर', stateOrRegion: 'Rajasthan', country: 'India', latitude: 26.9124, longitude: 75.7873, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'guwahati', nameEn: 'Guwahati', nameHi: 'गुवाहाटी', stateOrRegion: 'Assam', country: 'India', latitude: 26.1445, longitude: 91.7362, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'srinagar', nameEn: 'Srinagar', nameHi: 'श्रीनगर', stateOrRegion: 'Jammu and Kashmir', country: 'India', latitude: 34.0837, longitude: 74.7973, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'kathmandu', nameEn: 'Kathmandu', nameHi: 'काठमांडू', stateOrRegion: 'Bagmati', country: 'Nepal', latitude: 27.7172, longitude: 85.3240, ianaTimezone: 'Asia/Kathmandu', standardOffsetHours: 5.75 },
  { id: 'ayodhya', nameEn: 'Ayodhya', nameHi: 'अयोध्या', stateOrRegion: 'Uttar Pradesh', country: 'India', latitude: 26.7922, longitude: 82.1998, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'prayagraj', nameEn: 'Prayagraj', nameHi: 'प्रयागराज', stateOrRegion: 'Uttar Pradesh', country: 'India', latitude: 25.4358, longitude: 81.8463, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5, aliases: ['allahabad', 'इलाहाबाद'] },
  { id: 'mathura', nameEn: 'Mathura', nameHi: 'मथुरा', stateOrRegion: 'Uttar Pradesh', country: 'India', latitude: 27.4924, longitude: 77.6737, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'haridwar', nameEn: 'Haridwar', nameHi: 'हरिद्वार', stateOrRegion: 'Uttarakhand', country: 'India', latitude: 29.9457, longitude: 78.1642, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'rishikesh', nameEn: 'Rishikesh', nameHi: 'ऋषिकेश', stateOrRegion: 'Uttarakhand', country: 'India', latitude: 30.0869, longitude: 78.2676, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'dehradun', nameEn: 'Dehradun', nameHi: 'देहरादून', stateOrRegion: 'Uttarakhand', country: 'India', latitude: 30.3165, longitude: 78.0322, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'ujjain', nameEn: 'Ujjain', nameHi: 'उज्जैन', stateOrRegion: 'Madhya Pradesh', country: 'India', latitude: 23.1765, longitude: 75.7885, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'bhopal', nameEn: 'Bhopal', nameHi: 'भोपाल', stateOrRegion: 'Madhya Pradesh', country: 'India', latitude: 23.2599, longitude: 77.4126, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'indore', nameEn: 'Indore', nameHi: 'इंदौर', stateOrRegion: 'Madhya Pradesh', country: 'India', latitude: 22.7196, longitude: 75.8577, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'gwalior', nameEn: 'Gwalior', nameHi: 'ग्वालियर', stateOrRegion: 'Madhya Pradesh', country: 'India', latitude: 26.2183, longitude: 78.1828, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'jabalpur', nameEn: 'Jabalpur', nameHi: 'जबलपुर', stateOrRegion: 'Madhya Pradesh', country: 'India', latitude: 23.1815, longitude: 79.9864, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'lucknow', nameEn: 'Lucknow', nameHi: 'लखनऊ', stateOrRegion: 'Uttar Pradesh', country: 'India', latitude: 26.8467, longitude: 80.9462, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'kanpur', nameEn: 'Kanpur', nameHi: 'कानपुर', stateOrRegion: 'Uttar Pradesh', country: 'India', latitude: 26.4499, longitude: 80.3319, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'agra', nameEn: 'Agra', nameHi: 'आगरा', stateOrRegion: 'Uttar Pradesh', country: 'India', latitude: 27.1767, longitude: 78.0081, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'gorakhpur', nameEn: 'Gorakhpur', nameHi: 'गोरखपुर', stateOrRegion: 'Uttar Pradesh', country: 'India', latitude: 26.7606, longitude: 83.3732, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'meerut', nameEn: 'Meerut', nameHi: 'मेरठ', stateOrRegion: 'Uttar Pradesh', country: 'India', latitude: 28.9845, longitude: 77.7064, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'noida', nameEn: 'Noida', nameHi: 'नोएडा', stateOrRegion: 'Uttar Pradesh', country: 'India', latitude: 28.5355, longitude: 77.3910, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'ghaziabad', nameEn: 'Ghaziabad', nameHi: 'गाजियाबाद', stateOrRegion: 'Uttar Pradesh', country: 'India', latitude: 28.6692, longitude: 77.4538, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'patna', nameEn: 'Patna', nameHi: 'पटना', stateOrRegion: 'Bihar', country: 'India', latitude: 25.5941, longitude: 85.1376, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'gaya', nameEn: 'Gaya', nameHi: 'गया', stateOrRegion: 'Bihar', country: 'India', latitude: 24.7914, longitude: 85.0002, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'muzaffarpur', nameEn: 'Muzaffarpur', nameHi: 'मुजफ्फरपुर', stateOrRegion: 'Bihar', country: 'India', latitude: 26.1197, longitude: 85.3910, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'bhagalpur', nameEn: 'Bhagalpur', nameHi: 'भागलपुर', stateOrRegion: 'Bihar', country: 'India', latitude: 25.2425, longitude: 86.9842, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'darbhanga', nameEn: 'Darbhanga', nameHi: 'दरभंगा', stateOrRegion: 'Bihar', country: 'India', latitude: 26.1542, longitude: 85.8918, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'ranchi', nameEn: 'Ranchi', nameHi: 'रांची', stateOrRegion: 'Jharkhand', country: 'India', latitude: 23.3441, longitude: 85.3096, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'jamshedpur', nameEn: 'Jamshedpur', nameHi: 'जमशेदपुर', stateOrRegion: 'Jharkhand', country: 'India', latitude: 22.8046, longitude: 86.2029, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'dhanbad', nameEn: 'Dhanbad', nameHi: 'धनबाद', stateOrRegion: 'Jharkhand', country: 'India', latitude: 23.7957, longitude: 86.4304, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'deoghar', nameEn: 'Deoghar', nameHi: 'देवघर', stateOrRegion: 'Jharkhand', country: 'India', latitude: 24.4852, longitude: 86.6948, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'bhubaneswar', nameEn: 'Bhubaneswar', nameHi: 'भुवनेश्वर', stateOrRegion: 'Odisha', country: 'India', latitude: 20.2961, longitude: 85.8245, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'puri', nameEn: 'Puri', nameHi: 'पुरी', stateOrRegion: 'Odisha', country: 'India', latitude: 19.8135, longitude: 85.8312, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'cuttack', nameEn: 'Cuttack', nameHi: 'कटक', stateOrRegion: 'Odisha', country: 'India', latitude: 20.4625, longitude: 85.8830, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'raipur', nameEn: 'Raipur', nameHi: 'रायपुर', stateOrRegion: 'Chhattisgarh', country: 'India', latitude: 21.2514, longitude: 81.6296, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'ahmedabad', nameEn: 'Ahmedabad', nameHi: 'अहमदाबाद', stateOrRegion: 'Gujarat', country: 'India', latitude: 23.0225, longitude: 72.5714, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'surat', nameEn: 'Surat', nameHi: 'सूरत', stateOrRegion: 'Gujarat', country: 'India', latitude: 21.1702, longitude: 72.8311, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'vadodara', nameEn: 'Vadodara', nameHi: 'वडोदरा', stateOrRegion: 'Gujarat', country: 'India', latitude: 22.3072, longitude: 73.1812, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'rajkot', nameEn: 'Rajkot', nameHi: 'राजकोट', stateOrRegion: 'Gujarat', country: 'India', latitude: 22.3039, longitude: 70.8022, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'dwarka', nameEn: 'Dwarka', nameHi: 'द्वारका', stateOrRegion: 'Gujarat', country: 'India', latitude: 22.2442, longitude: 68.9685, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'somnath', nameEn: 'Somnath', nameHi: 'सोमनाथ', stateOrRegion: 'Gujarat', country: 'India', latitude: 20.8880, longitude: 70.4012, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'pune', nameEn: 'Pune', nameHi: 'पुणे', stateOrRegion: 'Maharashtra', country: 'India', latitude: 18.5204, longitude: 73.8567, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'nagpur', nameEn: 'Nagpur', nameHi: 'नागपुर', stateOrRegion: 'Maharashtra', country: 'India', latitude: 21.1458, longitude: 79.0882, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'nashik', nameEn: 'Nashik', nameHi: 'नासिक', stateOrRegion: 'Maharashtra', country: 'India', latitude: 19.9975, longitude: 73.7898, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'shirdi', nameEn: 'Shirdi', nameHi: 'शिरडी', stateOrRegion: 'Maharashtra', country: 'India', latitude: 19.7645, longitude: 74.4762, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'hyderabad', nameEn: 'Hyderabad', nameHi: 'हैदराबाद', stateOrRegion: 'Telangana', country: 'India', latitude: 17.3850, longitude: 78.4867, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'tirupati', nameEn: 'Tirupati', nameHi: 'तिरुपति', stateOrRegion: 'Andhra Pradesh', country: 'India', latitude: 13.6288, longitude: 79.4192, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'visakhapatnam', nameEn: 'Visakhapatnam', nameHi: 'विशाखापत्तनम', stateOrRegion: 'Andhra Pradesh', country: 'India', latitude: 17.6868, longitude: 83.2185, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'madurai', nameEn: 'Madurai', nameHi: 'मदुरै', stateOrRegion: 'Tamil Nadu', country: 'India', latitude: 9.9252, longitude: 78.1198, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'rameswaram', nameEn: 'Rameswaram', nameHi: 'रामेश्वरम', stateOrRegion: 'Tamil Nadu', country: 'India', latitude: 9.2876, longitude: 79.3129, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'kanyakumari', nameEn: 'Kanyakumari', nameHi: 'कन्याकुमारी', stateOrRegion: 'Tamil Nadu', country: 'India', latitude: 8.0883, longitude: 77.5385, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'dibrugarh', nameEn: 'Dibrugarh', nameHi: 'डिब्रूगढ़', stateOrRegion: 'Assam', country: 'India', latitude: 27.4728, longitude: 94.9120, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'porbandar', nameEn: 'Porbandar', nameHi: 'पोरबंदर', stateOrRegion: 'Gujarat', country: 'India', latitude: 21.6417, longitude: 69.6293, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'kochi', nameEn: 'Kochi', nameHi: 'कोच्चि', stateOrRegion: 'Kerala', country: 'India', latitude: 9.9312, longitude: 76.2673, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'thiruvananthapuram', nameEn: 'Thiruvananthapuram', nameHi: 'तिरुवनंतपुरम', stateOrRegion: 'Kerala', country: 'India', latitude: 8.5241, longitude: 76.9366, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'mysuru', nameEn: 'Mysuru', nameHi: 'मैसूरु', stateOrRegion: 'Karnataka', country: 'India', latitude: 12.2958, longitude: 76.6394, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'panaji', nameEn: 'Panaji', nameHi: 'पणजी', stateOrRegion: 'Goa', country: 'India', latitude: 15.4909, longitude: 73.8278, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'jodhpur', nameEn: 'Jodhpur', nameHi: 'जोधपुर', stateOrRegion: 'Rajasthan', country: 'India', latitude: 26.2389, longitude: 73.0243, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'udaipur', nameEn: 'Udaipur', nameHi: 'उदयपुर', stateOrRegion: 'Rajasthan', country: 'India', latitude: 24.5854, longitude: 73.7125, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'ajmer', nameEn: 'Ajmer', nameHi: 'अजमेर', stateOrRegion: 'Rajasthan', country: 'India', latitude: 26.4499, longitude: 74.6399, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'kota', nameEn: 'Kota', nameHi: 'कोटा', stateOrRegion: 'Rajasthan', country: 'India', latitude: 25.2138, longitude: 75.8648, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'bikaner', nameEn: 'Bikaner', nameHi: 'बीकानेर', stateOrRegion: 'Rajasthan', country: 'India', latitude: 28.0229, longitude: 73.3119, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'chandigarh', nameEn: 'Chandigarh', nameHi: 'चंडीगढ़', stateOrRegion: 'Chandigarh', country: 'India', latitude: 30.7333, longitude: 76.7794, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'amritsar', nameEn: 'Amritsar', nameHi: 'अमृतसर', stateOrRegion: 'Punjab', country: 'India', latitude: 31.6340, longitude: 74.8723, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'ludhiana', nameEn: 'Ludhiana', nameHi: 'लुधियाना', stateOrRegion: 'Punjab', country: 'India', latitude: 30.9010, longitude: 75.8573, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'shimla', nameEn: 'Shimla', nameHi: 'शिमला', stateOrRegion: 'Himachal Pradesh', country: 'India', latitude: 31.1048, longitude: 77.1734, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'jammu', nameEn: 'Jammu', nameHi: 'जम्मू', stateOrRegion: 'Jammu and Kashmir', country: 'India', latitude: 32.7266, longitude: 74.8570, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'gurugram', nameEn: 'Gurugram', nameHi: 'गुरुग्राम', stateOrRegion: 'Haryana', country: 'India', latitude: 28.4595, longitude: 77.0266, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5, aliases: ['gurgaon'] },
  { id: 'faridabad', nameEn: 'Faridabad', nameHi: 'फरीदाबाद', stateOrRegion: 'Haryana', country: 'India', latitude: 28.4089, longitude: 77.3178, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'shillong', nameEn: 'Shillong', nameHi: 'शिलांग', stateOrRegion: 'Meghalaya', country: 'India', latitude: 25.5788, longitude: 91.8933, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'gangtok', nameEn: 'Gangtok', nameHi: 'गंगटोक', stateOrRegion: 'Sikkim', country: 'India', latitude: 27.3389, longitude: 88.6065, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'imphal', nameEn: 'Imphal', nameHi: 'इम्फाल', stateOrRegion: 'Manipur', country: 'India', latitude: 24.8170, longitude: 93.9368, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'siliguri', nameEn: 'Siliguri', nameHi: 'सिलीगुड़ी', stateOrRegion: 'West Bengal', country: 'India', latitude: 26.7271, longitude: 88.3953, ianaTimezone: 'Asia/Kolkata', standardOffsetHours: 5.5 },
  { id: 'london', nameEn: 'London', nameHi: 'लंदन', stateOrRegion: 'England', country: 'United Kingdom', latitude: 51.5072, longitude: -0.1276, ianaTimezone: 'Europe/London', standardOffsetHours: 0 },
  { id: 'new_york', nameEn: 'New York', nameHi: 'न्यूयॉर्क', stateOrRegion: 'New York', country: 'United States', latitude: 40.7128, longitude: -74.0060, ianaTimezone: 'America/New_York', standardOffsetHours: -5 },
  { id: 'dubai', nameEn: 'Dubai', nameHi: 'दुबई', stateOrRegion: 'Dubai', country: 'UAE', latitude: 25.2048, longitude: 55.2708, ianaTimezone: 'Asia/Dubai', standardOffsetHours: 4 },
  { id: 'singapore', nameEn: 'Singapore', nameHi: 'सिंगापुर', stateOrRegion: 'Central', country: 'Singapore', latitude: 1.3521, longitude: 103.8198, ianaTimezone: 'Asia/Singapore', standardOffsetHours: 8 },
  { id: 'sydney', nameEn: 'Sydney', nameHi: 'सिडनी', stateOrRegion: 'NSW', country: 'Australia', latitude: -33.8688, longitude: 151.2093, ianaTimezone: 'Australia/Sydney', standardOffsetHours: 10 },
  { id: 'toronto', nameEn: 'Toronto', nameHi: 'टोरंटो', stateOrRegion: 'Ontario', country: 'Canada', latitude: 43.6532, longitude: -79.3832, ianaTimezone: 'America/Toronto', standardOffsetHours: -5 },
  { id: 'mauritius', nameEn: 'Port Louis', nameHi: 'पोर्ट लुइस', stateOrRegion: 'Port Louis', country: 'Mauritius', latitude: -20.1609, longitude: 57.5012, ianaTimezone: 'Indian/Mauritius', standardOffsetHours: 4 }
];

export function searchOfflineCities(query: string, limit = 15): OfflineCityEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return OFFLINE_CITY_DATABASE.slice(0, limit);
  return OFFLINE_CITY_DATABASE.filter((c) => {
    if (c.nameEn.toLowerCase().includes(q) || c.nameHi.includes(query.trim())) return true;
    if (c.stateOrRegion.toLowerCase().includes(q) || c.country.toLowerCase().includes(q)) return true;
    return (c.aliases || []).some((a) => a.toLowerCase().includes(q) || a.includes(query.trim()));
  }).slice(0, limit);
}

export function resolveOfflineCity(query: string): OfflineCityEntry | null {
  const match = /\[(\d+)\]$/.exec(query.trim());
  if (match) {
    try {
      const city = JSON.parse(localStorage.getItem('aastha.geo.' + match[1]) || 'null');
      if (city?.id !== 'gn' + match[1] || city.ianaTimezone !== 'Asia/Kolkata' ||
          !Number.isFinite(city.latitude) || !Number.isFinite(city.longitude) ||
          city.latitude < 6 || city.latitude > 38 || city.longitude < 68 || city.longitude > 98 ||
          query.trim() !== city.nameEn + ', ' + city.stateOrRegion + ' [' + match[1] + ']') return null;
      return city;
    } catch { return null; }
  }
  const q = query.trim().toLowerCase();
  if (!q) return null;
  // Exact match first
  const exact = OFFLINE_CITY_DATABASE.find(
    (c) =>
      c.nameEn.toLowerCase() === q ||
      c.nameHi === query.trim() ||
      (c.aliases || []).some((a) => a.toLowerCase() === q || a === query.trim())
  );
  if (exact) return exact;
  // Older profiles stored "Patna Bihar" without a comma. Require the full
  // known region so a similarly named town in another state cannot match.
  if (!q.includes(',')) {
    const normalized = q.replace(/\s+/g, ' ');
    return OFFLINE_CITY_DATABASE.find(c =>
      [c.nameEn, c.nameHi, ...(c.aliases || [])].some(name =>
        (name + ' ' + c.stateOrRegion).toLowerCase() === normalized
      )
    ) || null;
  }
  // Accept a city followed by its region/country, never a substring of another name.
  const [city,...parts] = q.split(',').map(v => v.trim());
  if (!city || !parts.length) return null;
  return OFFLINE_CITY_DATABASE.find(c =>
    [c.nameEn,c.nameHi,...(c.aliases || [])].some(v => v.toLowerCase() === city)
    && parts.every(v => [c.stateOrRegion,c.country].some(p => p.toLowerCase() === v))
  ) || null;
}

const formatters = new Map<string, Intl.DateTimeFormat>();

/** Offset at an instant, including historical and seasonal changes in Android's timezone data. */
export function offsetAt(city: OfflineCityEntry, instant: Date): number {
  const zone = city.ianaTimezone;
  let f = formatters.get(zone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-GB', { timeZone: zone, hourCycle: 'h23',
      year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
    formatters.set(zone, f);
  }
  const parts = Object.fromEntries(f.formatToParts(instant).map(p => [p.type, Number(p.value)]));
  const wall = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return (wall - Math.floor(instant.getTime()/1000)*1000) / 3600000;
}

/** A DST gap or repeated local time cannot identify one unique instant. */
export function birthOffset(city: OfflineCityEntry, wallMs: number): number {
  const candidates = new Set([-1, 0, 1].map(d => offsetAt(city, new Date(wallMs + d * 86400000))));
  const matches = [...candidates].filter(h => offsetAt(city, new Date(wallMs - h * 3600000)) === h);
  if (matches.length !== 1) throw new Error('जन्म समय की पुष्टि करें / Ambiguous or nonexistent local birth time.');
  return matches[0];
}
