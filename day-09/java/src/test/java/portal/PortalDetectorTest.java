package portal;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

public class PortalDetectorTest {

    private final PortalDetector detector = new PortalDetector();

    @ParameterizedTest
    @CsvSource({
            "-12, -12, -12, DORMANT",
            "0, 0, 0, DORMANT",
            "-5, -5, -5, DORMANT",
            "-12, -8, -4, REVEIL",
            "-4, 0, 6, REVEIL",
            "1, 3, 5, REVEIL",
            "-4, 0, 8, OUVERTURE",
            "-10, 0, 5, OUVERTURE",
            "5, 10, 20, OUVERTURE",
            "6, 6, 6, STABLE",
            "4, 2, 0, STABLE",
            "8, 2, 10, STABLE",
            "6, 0, -6, DANGER",
            "9, 5, -1, DANGER",
            "10, 5, 0, DANGER"
    })
    void should_detect_expected_state(int t1, int t2, int t3, String expected) {
        assertThat(detector.detect(t1, t2, t3)).isEqualTo(expected);
    }

    @Test
    void should_count_states_on_example() {
        List<String> lines = List.of(
                "-12 -12 -12",
                "-12 -8 -4",
                "-4 0 6",
                "6 6 6",
                "6 0 -6",
                "0 0 0",
                "-6 -6 -6",
                "-8 -4 0",
                "4 2 0",
                "-2 4 10"
        );

        String result = detector.format(detector.analyze(lines));

        assertThat(result).isEqualTo("""
                DANGER: 1
                DORMANT: 3
                OUVERTURE: 1
                REVEIL: 3
                STABLE: 2""");
    }

    @Test
    void shoudl_count_states_on_empty_list() {
        List<String> lines = List.of();
        String result = detector.format(detector.analyze(lines));
        assertThat(result).isEqualTo("""
                DANGER: 0
                DORMANT: 0
                OUVERTURE: 0
                REVEIL: 0
                STABLE: 0""");
    }
}
