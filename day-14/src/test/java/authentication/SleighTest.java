package authentication;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;

public class SleighTest {

    @ParameterizedTest
    @MethodSource("dataCode")
    void should_return_expected_when_code_is_valid(String code, boolean expected) {
        assertThat(Sleigh.isValidCode(code)).isEqualTo(expected);
    }

    static Stream<Arguments> dataCode() {
        return Stream.of(
                Arguments.of(null, false),
                Arguments.of("", false),
                Arguments.of("   ", false),
                Arguments.of("ELF-AB12-CD34-EFGH5", false),
                Arguments.of("ELF-ZZ99-YY88-XX77X", true),
                Arguments.of("ELF-AA00-BB11-CC22Z", false),
                Arguments.of("ABC-ZZ99-YY88-XX77X", false),
                Arguments.of("ELF-ZZ99-YY88", false),
                Arguments.of("ELF-zz99-YY88-XX77X", false),
                Arguments.of("ELF-ZZ9-YY88-XX77X", false),
                Arguments.of("ELF-ZZ99-YY88-XX77Y", false),
                Arguments.of("ELF-AA00-BB11-CC23X", false),
                Arguments.of("ELF-AA00-BB11-CC23Z", true)
        );
    }

    @Test
    void should_return_expected_to_all_valid_codes_in_file() throws Exception {
        try (var lines = FileUtils.getInputAsStream("codes")) {
            long validCount = lines.filter(Sleigh::isValidCode).count();
            assertThat(validCount).isEqualTo(499_718);
        }
    }
}
