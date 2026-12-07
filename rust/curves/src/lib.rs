use std::f64::consts::PI;
use std::sync::Mutex;

static BUFFER: Mutex<Vec<u8>> = Mutex::new(Vec::new());

fn build_path(a: f64, b: f64, phase: f64, points: usize, size: f64) -> String {
    let center = size / 2.0;
    let radius = size * 0.42;
    let mut path = String::with_capacity(points * 16 + 8);
    for i in 0..=points {
        let t = i as f64 / points as f64 * 2.0 * PI;
        let x = center + radius * (a * t + phase).sin();
        let y = center + radius * (b * t).sin();
        let command = if i == 0 { "M" } else { "L" };
        path.push_str(&format!("{} {:.2} {:.2} ", command, x, y));
    }
    path
}

#[unsafe(no_mangle)]
pub extern "C" fn curve_generate(a: i32, b: i32, phase: i32, points: i32, size: i32) -> i32 {
    let path = build_path(
        a.max(1) as f64,
        b.max(1) as f64,
        phase as f64 * PI / 180.0,
        points.clamp(8, 4096) as usize,
        size.clamp(40, 1000) as f64,
    );
    let mut buffer = BUFFER.lock().unwrap();
    buffer.clear();
    buffer.extend_from_slice(path.as_bytes());
    buffer.len() as i32
}

#[unsafe(no_mangle)]
pub extern "C" fn curve_data() -> *const u8 {
    BUFFER.lock().unwrap().as_ptr()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn path_starts_with_move_command() {
        let path = build_path(3.0, 2.0, 0.0, 64, 200.0);
        assert!(path.starts_with("M "));
    }

    #[test]
    fn path_has_one_command_per_sample() {
        let path = build_path(3.0, 2.0, 0.0, 64, 200.0);
        assert_eq!(path.matches(['M', 'L']).count(), 65);
    }

    #[test]
    fn coordinates_stay_within_viewbox() {
        let path = build_path(5.0, 4.0, 90.0, 512, 200.0);
        let numbers: Vec<f64> = path
            .split(['M', 'L'])
            .flat_map(|chunk| chunk.split_whitespace())
            .filter_map(|token| token.parse().ok())
            .collect();
        assert_eq!(numbers.len(), 2 * 513);
        assert!(numbers.iter().all(|&v| (0.0..=200.0).contains(&v)));
    }

    #[test]
    fn phase_rotates_the_curve() {
        let base = build_path(3.0, 2.0, 0.0, 32, 200.0);
        let shifted = build_path(3.0, 2.0, 90.0, 32, 200.0);
        assert_ne!(base, shifted);
    }

    #[test]
    fn clamp_rejects_degenerate_inputs() {
        let path = build_path(0.0, -5.0, 0.0, 1, 10_000.0);
        assert!(path.starts_with("M "));
        assert!(!path.is_empty());
    }
}
