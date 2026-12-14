package authentication;

import java.util.regex.Pattern;

public final class Sleigh {

    private static final Pattern COMPILE_PATTERN =
            Pattern.compile("^ELF-[A-Z]{2}\\d{2}-[A-Z]{2}\\d{2}-[A-Z]{2}\\d{2}[XZ]$");

    private Sleigh() {
    }

    public static boolean isValidCode(String input) {
        if (input == null || !COMPILE_PATTERN.matcher(input).matches()) return false;
        int sumNumber = input.chars()
                .filter(Character::isDigit)
                .map(Character::getNumericValue)
                .sum();
        char expectedLetter = (sumNumber % 2 == 0) ? 'X' : 'Z';
        return input.charAt(18) == expectedLetter;
    }
}