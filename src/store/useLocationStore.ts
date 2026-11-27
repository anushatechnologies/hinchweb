import { create } from 'zustand';
import { locationApi } from '../api/locationApi';
import type { ReverseGeocodeLocationData } from '../types';

interface LocationState {
  pincode: string;
  city: string;
  state: string;
  area?: string;
  district?: string;
  formattedAddress?: string;
  isInterState: boolean;
  serviceable: boolean;
  estimatedDays: number;
  isExpressAvailable: boolean;
  isOpenModal: boolean;
  isDetectingLocation: boolean;
  openPincodeModal: () => void;
  closePincodeModal: () => void;
  setPincode: (pincode: string, city?: string, state?: string) => Promise<void>;
  detectCurrentLocation: () => Promise<ReverseGeocodeLocationData | null>;
}

const PINCODE_MAP: Record<string, { city: string; state: string; isInterState: boolean }> = {
  '500081': { city: 'Hyderabad', state: 'Telangana', isInterState: false },
  '500034': { city: 'Hyderabad', state: 'Telangana', isInterState: false },
  '500018': { city: 'Hyderabad', state: 'Telangana', isInterState: false },
  '500005': { city: 'Secunderabad', state: 'Telangana', isInterState: false },
  '500090': { city: 'Hyderabad', state: 'Telangana', isInterState: false },
  '501301': { city: 'Hyderabad', state: 'Telangana', isInterState: false },
  '500072': { city: 'Hyderabad', state: 'Telangana', isInterState: false },
  '500038': { city: 'Hyderabad', state: 'Telangana', isInterState: false },
  '500032': { city: 'Hyderabad', state: 'Telangana', isInterState: false },
  '500044': { city: 'Hyderabad', state: 'Telangana', isInterState: false },
  '500016': { city: 'Hyderabad', state: 'Telangana', isInterState: false },
};

export const useLocationStore = create<LocationState>((set) => ({
  pincode: '500081',
  city: 'Hyderabad',
  state: 'Telangana',
  area: 'Madhapur',
  district: 'Hyderabad',
  formattedAddress: 'Madhapur, HITEC City, Hyderabad, Telangana 500081, India',
  isInterState: false,
  serviceable: true,
  estimatedDays: 2,
  isExpressAvailable: true,
  isOpenModal: false,
  isDetectingLocation: false,

  openPincodeModal: () => set({ isOpenModal: true }),
  closePincodeModal: () => set({ isOpenModal: false }),

  setPincode: async (pincode: string, customCity?: string, customState?: string) => {
    const cleanPin = pincode.trim().slice(0, 6);
    const lookup = PINCODE_MAP[cleanPin];

    // Optimistically set location
    set({
      pincode: cleanPin,
      city: lookup?.city || customCity || 'Delivery Destination',
      state: lookup?.state || customState || 'Telangana',
      isInterState: lookup ? lookup.isInterState : false,
      isOpenModal: false,
    });

    // Check live serviceability from backend API
    try {
      const res = await locationApi.checkServiceability(cleanPin);
      if (res && res.city) {
        set({
          pincode: cleanPin,
          city: res.city,
          state: res.state,
          area: res.area,
          district: res.district,
          serviceable: res.serviceable,
          estimatedDays: res.estimatedDays,
          isExpressAvailable: res.isExpressAvailable,
          isInterState: res.state !== 'Telangana',
        });
      }
    } catch {
      // Keep optimistic values if network error
    }
  },

  detectCurrentLocation: async (): Promise<ReverseGeocodeLocationData | null> => {
    if (!navigator.geolocation) {
      throw new Error('Geolocation is not supported by your browser');
    }

    set({ isDetectingLocation: true });

    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const geo = await locationApi.reverseGeocode(latitude, longitude);

            set({
              pincode: geo.pincode,
              city: geo.city,
              state: geo.state,
              area: geo.area,
              formattedAddress: geo.formattedAddress,
              isInterState: geo.state !== 'Telangana',
              isDetectingLocation: false,
              isOpenModal: false,
            });

            // Check serviceability for the resolved pincode
            if (geo.pincode) {
              locationApi.checkServiceability(geo.pincode).then((serv) => {
                set({
                  serviceable: serv.serviceable,
                  estimatedDays: serv.estimatedDays,
                  isExpressAvailable: serv.isExpressAvailable,
                });
              }).catch(() => {});
            }

            resolve(geo);
          } catch (err) {
            set({ isDetectingLocation: false });
            reject(err);
          }
        },
        (error) => {
          set({ isDetectingLocation: false });
          reject(new Error(error.message || 'Unable to retrieve location'));
        },
        { timeout: 10000, enableHighAccuracy: true }
      );
    });
  },
}));
