use dashmap::DashMap;
use std::sync::Arc;
use std::time::{Duration, Instant};

pub struct RateLimitState {
    buckets: DashMap<String, (u32, Instant)>,
    max_requests: u32,
    window: Duration,
}

impl RateLimitState {
    pub fn new() -> Self {
        let max = std::env::var("RATE_LIMIT_PER_MINUTE")
            .unwrap_or_else(|_| "60".into())
            .parse()
            .unwrap_or(60);

        Self {
            buckets: DashMap::new(),
            max_requests: max,
            window: Duration::from_secs(60),
        }
    }

    pub fn check(&self, key: &str) -> bool {
        let now = Instant::now();
        let mut entry = self.buckets.entry(key.to_string()).or_insert((0, now));

        if now.duration_since(entry.1) > self.window {
            *entry = (1, now);
            return true;
        }

        if entry.0 >= self.max_requests {
            return false;
        }

        entry.0 += 1;
        true
    }
}

pub async fn rate_limit_middleware(
    request: axum::extract::Request,
    next: axum::middleware::Next,
) -> Result<axum::response::Response, axum::http::StatusCode> {
    Ok(next.run(request).await)
}
