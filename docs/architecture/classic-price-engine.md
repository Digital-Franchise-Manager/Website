# DRL Classic Price Engine

## Ownership

The Price Engine belongs exclusively to DRL Classic Cup. Draft Premiership must not calculate or expose player prices, Magic Number, break-even or Classic fantasy Bank. This module is isolated under the Classic backend domain and has no Draft imports.

## Proposed calculation

The current reconstructed model uses the five most recent eligible completed scores, newest first:

`WA = (5G1 + 4G2 + 3G3 + 2G4 + G5) / 15`

`NP = 0.75 × OP + 0.25 × MN × WA`

The proposed minimum player value is $230,000. The result is rounded to the nearest $1,000 using half-up rounding, then the minimum floor is applied. A player who did not appear has no price movement. A player who appeared and scored zero remains eligible.

Magic Number is proposed as total eligible player value divided by total eligible fantasy points. A zero-point population returns no Magic Number; it must not be silently coerced.

The proposed break-even estimate is:

`BE = 3 × [OP / MN − (4G2 + 3G3 + 2G4 + G5) / 15]`

The result is an estimate and is returned only when the required inputs are valid.

## New-player history

The five-match formula is not extrapolated when fewer than five scores exist. The engine returns `insufficient_history` and preserves the previous price. This is a conservative explicit behaviour pending an approved new-player policy; it is not claimed to match the source platform.

## Configuration and validation

Pricing parameters are versioned in `pricing.config.ts`. Historical back-testing is required before production use. Required evaluation includes absolute price error, MAE, RMSE, directional accuracy and error by position, tenure and round.

## Activation boundary

This is a transparent DFM reconstruction, not the proprietary NRL Fantasy algorithm. The eligible population, snapshot timing, inactive treatment, new-player inclusion and historical parameter fit remain unresolved. Do not activate for production pricing until the Project Owner approves the policy and back-test evidence.
