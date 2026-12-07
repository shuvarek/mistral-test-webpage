use std::sync::atomic::{AtomicI32, Ordering};

static COUNT: AtomicI32 = AtomicI32::new(0);

#[unsafe(no_mangle)]
pub extern "C" fn counter_add(delta: i32) -> i32 {
    COUNT.fetch_add(delta, Ordering::Relaxed) + delta
}

#[unsafe(no_mangle)]
pub extern "C" fn counter_get() -> i32 {
    COUNT.load(Ordering::Relaxed)
}
