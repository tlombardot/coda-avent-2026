package clochette;


public class ClochetteSoung {

    public String soung(int i) {
        String result = "";
        for (int j = 1; j < i + 1; j++) {
            result += "DING";
            if (j % 2 == 0)
                result += "-DONG";
            if (j % 4 == 0)
                result += "-CLANG";
            result += "\n";
        }
        return result.trim();
    }

    
    
}
