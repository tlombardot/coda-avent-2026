package enfants;

import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;

class SantaRegistryTests {
    private static String repeat(char c, int times) {
        return String.valueOf(c).repeat(Math.max(0, times));
    }

    private static Stream<ChildTestCase> childBehaviorTestCases() {
        return Stream.of(
                new ChildTestCase(null, false),
                new ChildTestCase("xA", false),
                new ChildTestCase("", false),
                new ChildTestCase("+", true),
                new ChildTestCase("-", false),
                new ChildTestCase("++", true),
                new ChildTestCase("+-", false),
                new ChildTestCase("++-", true),
                new ChildTestCase("+--", false),
                new ChildTestCase("----", false),
                new ChildTestCase("++++", true),
                new ChildTestCase("++--", false),
                new ChildTestCase("+-+", true),
                new ChildTestCase(repeat('+', 100) + repeat('-', 50), true),
                new ChildTestCase(repeat('+', 50) + repeat('-', 100), false),
                new ChildTestCase(repeat('+', 50) + repeat('-', 50), false),
                new ChildTestCase(repeat('+', 100) + repeat('-', 100), false),
                new ChildTestCase(repeat('+', 150) + repeat('-', 140), true),
                new ChildTestCase(repeat('+', 80) + repeat('-', 120), false)
        );
    }

    @ParameterizedTest
    @MethodSource("childBehaviorTestCases")
    void should_evaluate_child_behavior_correctly(ChildTestCase testCase) {
        assertThat(SantaRegistry.isWellBehaved(testCase.input()))
                .as("Input: %s", testCase.input())
                .isEqualTo(testCase.expectedResult());
    }

    private record ChildTestCase(String input, boolean expectedResult) {
    }
}
