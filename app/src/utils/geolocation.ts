export const WALK_GEOLOCATION_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  maximumAge: 0,
  timeout: 10_000,
};

export type WalkGeolocationErrorCode =
  | "UNSUPPORTED"
  | "PERMISSION_DENIED"
  | "POSITION_UNAVAILABLE"
  | "TIMEOUT"
  | "UNKNOWN";

export class WalkGeolocationError extends Error {
  constructor(
    public readonly code: WalkGeolocationErrorCode,
    message: string
  ) {
    super(message);
    this.name = "WalkGeolocationError";
  }
}

function toWalkGeolocationError(error: GeolocationPositionError): WalkGeolocationError {
  switch (error.code) {
    case 1:
      return new WalkGeolocationError(
        "PERMISSION_DENIED",
        "산책을 시작하려면 위치 권한이 필요합니다. 브라우저 설정에서 위치 권한을 허용해주세요."
      );
    case 2:
      return new WalkGeolocationError(
        "POSITION_UNAVAILABLE",
        "현재 위치를 확인할 수 없습니다. 휴대폰의 위치 서비스를 켠 뒤 다시 시도해주세요."
      );
    case 3:
      return new WalkGeolocationError(
        "TIMEOUT",
        "현재 위치 확인 시간이 초과되었습니다. 위치 서비스를 확인한 뒤 다시 시도해주세요."
      );
    default:
      return new WalkGeolocationError(
        "UNKNOWN",
        "현재 위치를 확인하지 못했습니다. 잠시 후 다시 시도해주세요."
      );
  }
}

export function requestCurrentWalkPosition(): Promise<GeolocationPosition> {
  if (!navigator.geolocation) {
    return Promise.reject(
      new WalkGeolocationError(
        "UNSUPPORTED",
        "이 브라우저에서는 위치 기능을 지원하지 않습니다. 위치 기능을 지원하는 브라우저에서 다시 시도해주세요."
      )
    );
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      resolve,
      (error) => reject(toWalkGeolocationError(error)),
      WALK_GEOLOCATION_OPTIONS
    );
  });
}

export function getWalkGeolocationAlert(error: unknown): { title: string; message: string } {
  if (!(error instanceof WalkGeolocationError)) {
    return {
      title: "위치 확인 실패",
      message: "현재 위치를 확인하지 못했습니다. 잠시 후 다시 시도해주세요.",
    };
  }

  const titles: Record<WalkGeolocationErrorCode, string> = {
    UNSUPPORTED: "위치 기능 미지원",
    PERMISSION_DENIED: "위치 권한 필요",
    POSITION_UNAVAILABLE: "위치 확인 실패",
    TIMEOUT: "위치 확인 시간 초과",
    UNKNOWN: "위치 확인 실패",
  };

  return { title: titles[error.code], message: error.message };
}
