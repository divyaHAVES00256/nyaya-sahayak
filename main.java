//longest substring without repeating characheters
//lower cases
import java.util.*;
public class main {
    public static int find(String str){
        int left = 0;
        int maxlength = 0;

        //mainatianing our current window
        HashSet<Character> set = new HashSet<>();

        //exapnd the window using the right pointer
        for(int right = 0; right<str.length(); right++){
            char current = str.charAt(right);
            
            while(set.contains(current)){
                set.remove(str.charAt(left));
                left++;
            }

            set.add(current);

            maxlength = Math.max(maxlength, right - left +1);
        }

        return maxlength;
    }
    public static void main(String[] args) {
        System.out.println(find("aabbccacd"));
    }
}