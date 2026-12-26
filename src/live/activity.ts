// Android and other platforms: Live Activities do not exist.
export interface LiveProps { quote: string; short: string; category: string }
export async function syncLiveActivity(_on: boolean, _props: LiveProps, _canStart: boolean) {
  return true;
}
